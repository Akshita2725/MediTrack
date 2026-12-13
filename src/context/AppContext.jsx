import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { fetchClinicMetadata } from '../services/api.js';
import {
  INITIAL_DOCTORS, INITIAL_PATIENTS, INITIAL_APPOINTMENTS,
  INITIAL_PRESCRIPTIONS, INITIAL_FOLLOW_UPS, INITIAL_MESSAGES, INITIAL_CONVERSATIONS
} from '../data/initialData.js';

const AppContext = createContext(undefined);
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80';

export const AppProvider = ({ children }) => {
  const [role, setRole] = useLocalStorage('meditrack_v2026_role', 'receptionist');
  const [currentDoctorId, setCurrentDoctorId] = useLocalStorage('meditrack_v2026_doctor_id', 'doc-1');
  const [currentPatientId, setCurrentPatientId] = useLocalStorage('meditrack_v2026_patient_id', 'pat-1');
  const [doctors, setDoctors] = useLocalStorage('meditrack_v2026_doctors', INITIAL_DOCTORS);
  const [patients, setPatients] = useLocalStorage('meditrack_v2026_patients', INITIAL_PATIENTS);
  const [appointments, setAppointments] = useLocalStorage('meditrack_v2026_appointments', INITIAL_APPOINTMENTS);
  const [prescriptions, setPrescriptions] = useLocalStorage('meditrack_v2026_prescriptions', INITIAL_PRESCRIPTIONS);
  const [followUps, setFollowUps] = useLocalStorage('meditrack_v2026_followups', INITIAL_FOLLOW_UPS);
  const [messages, setMessages] = useLocalStorage('meditrack_v2026_messages', INITIAL_MESSAGES);
  const [conversations, setConversations] = useLocalStorage('meditrack_v2026_conversations', INITIAL_CONVERSATIONS);
  const [searchQuery, setSearchQuery] = useLocalStorage('meditrack_v2026_search', '');
  const [repeatPrescriptionData, setRepeatPrescriptionData] = useLocalStorage('meditrack_v2026_repeat_rx', null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const syncClinicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchClinicMetadata();
    } catch (err) {
      setError(err.message || 'Unable to sync clinic metadata');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { syncClinicData(); }, [syncClinicData]);

  const currentDoctor = useMemo(() => doctors.find(d => d.id === currentDoctorId) || doctors[0], [doctors, currentDoctorId]);
  const currentPatient = useMemo(() => patients.find(p => p.id === currentPatientId) || patients[0], [patients, currentPatientId]);
  const activeQueue = useMemo(() => appointments.filter(a => a.status !== 'Completed' && a.status !== 'Cancelled').sort((a, b) => a.queueNumber - b.queueNumber), [appointments]);
  const completedAppointments = useMemo(() => appointments.filter(a => a.status === 'Completed').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [appointments]);

  const addAppointment = useCallback((data) => {
    const doc = doctors.find(d => d.id === data.doctorId) || doctors[0];
    const item = { ...data, id: `apt-${Date.now()}`, queueNumber: appointments.length + 1, doctorId: doc.id, doctorName: doc.name, doctorSpecialty: doc.specialty, status: 'Scheduled', notes: data.notes || '', createdAt: new Date().toISOString() };
    setAppointments(prev => [...prev, item]);
    return item;
  }, [doctors, appointments.length, setAppointments]);

  const updateAppointmentStatus = useCallback((id, status) => setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status } : a))), [setAppointments]);
  const cancelAppointment = useCallback((id) => updateAppointmentStatus(id, 'Cancelled'), [updateAppointmentStatus]);

  const addPrescription = useCallback((data) => {
    const doc = doctors.find(d => d.id === data.doctorId) || currentDoctor || doctors[0];
    const pat = patients.find(p => p.id === data.patientId) || patients[0];
    const id = `rx-${Date.now()}`;
    const rx = { ...data, id, patientId: pat.id, patientName: pat.name, patientAge: pat.age, patientAllergies: pat.allergies || ['None known'], doctorId: doc.id, doctorName: doc.name, doctorSpecialty: doc.specialty, doctorQualification: doc.qualification, date: new Date().toISOString().split('T')[0], notes: data.notes || '', createdAt: new Date().toISOString() };
    setPrescriptions(prev => [rx, ...prev]);
    if (data.followUpDate) {
      setFollowUps(prev => [{ id: `fup-${Date.now()}`, patientId: pat.id, patientName: pat.name, doctorId: doc.id, doctorName: doc.name, doctorSpecialty: doc.specialty, dueDate: data.followUpDate, diagnosis: data.diagnosis, notes: `Follow-up for #${id}`, status: 'Pending', contact: pat.contact }, ...prev]);
    }
    return rx;
  }, [doctors, currentDoctor, patients, setPrescriptions, setFollowUps]);

  const addFollowUp = useCallback((data) => {
    const item = { id: `fup-${Date.now()}`, ...data, status: 'Pending' };
    setFollowUps(prev => [item, ...prev]);
    return item;
  }, [setFollowUps]);

  const updateFollowUpStatus = useCallback((id, status) => setFollowUps(prev => prev.map(f => (f.id === id ? { ...f, status } : f))), [setFollowUps]);
  const addPatient = useCallback((data) => { const item = { ...data, id: `pat-${Date.now()}`, avatar: data.avatar || DEFAULT_AVATAR, lastVisit: new Date().toISOString().split('T')[0] }; setPatients(prev => [...prev, item]); return item; }, [setPatients]);
  const addDoctor = useCallback((data) => { const item = { ...data, id: `doc-${Date.now()}`, avatar: data.avatar || DEFAULT_AVATAR, rating: 5.0, reviewCount: 1 }; setDoctors(prev => [...prev, item]); return item; }, [setDoctors]);
  const updateDoctorDutyStatus = useCallback((id, dutyStatus) => setDoctors(prev => prev.map(d => (d.id === id ? { ...d, dutyStatus } : d))), [setDoctors]);

  const sendMessage = useCallback((arg1, arg2, arg3) => {
    const isObj = typeof arg1 === 'object' && arg1 !== null;
    const recipientId = isObj ? (arg1.recipientId || arg1.receiverId) : arg1;
    const text = isObj ? (arg1.text || arg1.content || '') : (arg2 || '');
    const sender = role === 'doctor' ? currentDoctor : currentPatient;
    const msg = { id: `msg-${Date.now()}`, senderId: sender?.id || 'unknown', senderName: sender?.name || 'User', senderRole: role, recipientId, receiverId: recipientId, text, content: text, timestamp: new Date().toISOString(), isDoctorNote: isObj ? Boolean(arg1.isDoctorNote) : Boolean(arg3) };
    setMessages(prev => [...prev, msg]);
    return msg;
  }, [role, currentDoctor, currentPatient, setMessages]);

  const resetToDemoData = useCallback(() => {
    setDoctors(INITIAL_DOCTORS); setPatients(INITIAL_PATIENTS); setAppointments(INITIAL_APPOINTMENTS);
    setPrescriptions(INITIAL_PRESCRIPTIONS); setFollowUps(INITIAL_FOLLOW_UPS); setMessages(INITIAL_MESSAGES);
    setConversations(INITIAL_CONVERSATIONS); setRole('receptionist'); setCurrentDoctorId('doc-1');
    setCurrentPatientId('pat-1'); setSearchQuery(''); setRepeatPrescriptionData(null);
  }, [setDoctors, setPatients, setAppointments, setPrescriptions, setFollowUps, setMessages, setConversations, setRole, setCurrentDoctorId, setCurrentPatientId, setSearchQuery, setRepeatPrescriptionData]);

  const exportJsonData = useCallback(() => JSON.stringify({ doctors, patients, appointments, prescriptions, followUps, messages, exportedAt: new Date().toISOString() }, null, 2), [doctors, patients, appointments, prescriptions, followUps, messages]);

  const importJsonData = useCallback((jsonString) => {
    try {
      const p = JSON.parse(jsonString);
      if (Array.isArray(p.doctors)) setDoctors(p.doctors);
      if (Array.isArray(p.patients)) setPatients(p.patients);
      if (Array.isArray(p.appointments)) setAppointments(p.appointments);
      if (Array.isArray(p.prescriptions)) setPrescriptions(p.prescriptions);
      if (Array.isArray(p.followUps)) setFollowUps(p.followUps);
      if (Array.isArray(p.messages)) setMessages(p.messages);
      return { success: true, message: 'Clinic dataset restored.' };
    } catch (e) {
      return { success: false, message: `Invalid JSON: ${e.message}` };
    }
  }, [setDoctors, setPatients, setAppointments, setPrescriptions, setFollowUps, setMessages]);

  const value = {
    role, setRole, currentDoctor, currentDoctorId, setCurrentDoctorId, currentPatient, currentPatientId, setCurrentPatientId,
    doctors, setDoctors, patients, appointments, activeQueue, completedAppointments, prescriptions, followUps, messages, conversations,
    searchQuery, setSearchQuery, repeatPrescriptionData, setRepeatPrescriptionData, loading, error, retryFetch: syncClinicData,
    addAppointment, updateAppointmentStatus, cancelAppointment, addPrescription, addFollowUp, updateFollowUpStatus,
    addPatient, addDoctor, updateDoctorDutyStatus, sendMessage, resetToDemoData, importJsonData, exportJsonData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
};
