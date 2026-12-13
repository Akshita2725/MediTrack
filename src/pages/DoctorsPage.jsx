import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

// Helper to safely format availability object or string without React child crash
const formatAvailability = (avail) => {
  if (!avail) return '09:00 AM - 04:00 PM (Mon - Fri)';
  if (typeof avail === 'string') return avail;
  const hours = avail.hours || '09:00 AM - 04:00 PM';
  const days = Array.isArray(avail.days) ? avail.days.join(', ') : (avail.days || 'Mon - Fri');
  return `${hours} • ${days}`;
};

// Helper to get doctor duty status with sensible initial defaults
const getDutyStatus = (doc) => {
  if (doc.dutyStatus) return doc.dutyStatus;
  const num = parseInt(doc.id?.replace(/\D/g, '') || '1', 10);
  if (num % 3 === 0) return 'In Consultation';
  if (num % 5 === 0) return 'Off Duty';
  return 'On Duty';
};

export function DoctorsPage() {
  const { doctors, activeQueue, updateDoctorDutyStatus } = useApp();
  const [search, setSearch] = useState('');
  const [dutyFilter, setDutyFilter] = useState('All');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const debouncedSearch = useDebounce(search, 400);

  // Collect unique specialties
  const specialties = useMemo(
    () => ['All', ...new Set(doctors.map((d) => d.specialty).filter(Boolean))],
    [doctors]
  );

  // Counts for summary bar
  const { onDutyCount, inConsultCount, offDutyCount } = useMemo(() => {
    let onDuty = 0;
    let inConsult = 0;
    let offDuty = 0;
    doctors.forEach((d) => {
      const s = getDutyStatus(d);
      if (s === 'On Duty') onDuty += 1;
      else if (s === 'In Consultation') inConsult += 1;
      else if (s === 'Off Duty') offDuty += 1;
    });
    return { onDutyCount: onDuty, inConsultCount: inConsult, offDutyCount: offDuty };
  }, [doctors]);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setDutyFilter('All');
    setSpecialtyFilter('All');
    setSortBy('default');
  }, []);

  const handleDutyStatusChange = useCallback(
    (docId, newStatus) => {
      if (updateDoctorDutyStatus) {
        updateDoctorDutyStatus(docId, newStatus);
      }
    },
    [updateDoctorDutyStatus]
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    dutyFilter !== 'All' ||
    specialtyFilter !== 'All' ||
    sortBy !== 'default';

  const filteredDoctors = useMemo(() => {
    const q = (search.trim() === '' ? '' : debouncedSearch).trim().toLowerCase();

    const filtered = doctors.filter((doc) => {
      const status = getDutyStatus(doc);
      const matchesDuty = dutyFilter === 'All' || status === dutyFilter;
      const matchesSpec = specialtyFilter === 'All' || doc.specialty === specialtyFilter;
      if (!matchesDuty || !matchesSpec) return false;
      if (!q) return true;

      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        (doc.clinicAddress && doc.clinicAddress.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'fee-asc':
          return (a.consultationFee || a.fee || 50) - (b.consultationFee || b.fee || 50);
        case 'fee-desc':
          return (b.consultationFee || b.fee || 50) - (a.consultationFee || a.fee || 50);
        case 'exp-desc':
          return (b.experienceYears || 0) - (a.experienceYears || 0);
        default:
          return 0;
      }
    });
  }, [doctors, dutyFilter, specialtyFilter, debouncedSearch, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Doctors On Duty</h1>
          <p className="text-gray-500 text-sm">Real-time physician duty status, room allocation, and consultation queue</p>
        </div>
        <Link
          to="/book"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition text-center shadow-sm"
        >
          + Book Consultation
        </Link>
      </div>

      {/* Duty Roster Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setDutyFilter('All')}
          className={`p-3 rounded-xl border text-left transition ${
            dutyFilter === 'All' ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-100 hover:bg-gray-50'
          }`}
        >
          <span className="text-xs text-gray-500 block">Total Roster</span>
          <span className="text-xl font-bold text-gray-800">{doctors.length} Doctors</span>
        </button>

        <button
          type="button"
          onClick={() => setDutyFilter('On Duty')}
          className={`p-3 rounded-xl border text-left transition ${
            dutyFilter === 'On Duty' ? 'bg-green-50 border-green-300' : 'bg-white border-gray-100 hover:bg-gray-50'
          }`}
        >
          <span className="text-xs text-green-700 font-medium block">🟢 On Duty / Available</span>
          <span className="text-xl font-bold text-green-800">{onDutyCount} Ready</span>
        </button>

        <button
          type="button"
          onClick={() => setDutyFilter('In Consultation')}
          className={`p-3 rounded-xl border text-left transition ${
            dutyFilter === 'In Consultation' ? 'bg-amber-50 border-amber-300' : 'bg-white border-gray-100 hover:bg-gray-50'
          }`}
        >
          <span className="text-xs text-amber-700 font-medium block">🟡 In Consultation</span>
          <span className="text-xl font-bold text-amber-800">{inConsultCount} Busy</span>
        </button>

        <button
          type="button"
          onClick={() => setDutyFilter('Off Duty')}
          className={`p-3 rounded-xl border text-left transition ${
            dutyFilter === 'Off Duty' ? 'bg-gray-100 border-gray-300' : 'bg-white border-gray-100 hover:bg-gray-50'
          }`}
        >
          <span className="text-xs text-gray-500 block">⚪ Off Duty / Leave</span>
          <span className="text-xl font-bold text-gray-700">{offDutyCount} Out</span>
        </button>
      </div>

      {/* Search, Specialty Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <input
            type="text"
            aria-label="Search doctors"
            placeholder="Search by doctor name, specialty, room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort doctors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="default">Sort: Default</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="fee-asc">Sort: Fee (Low–High)</option>
              <option value="fee-desc">Sort: Fee (High–Low)</option>
              <option value="exp-desc">Sort: Experience</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full">
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSpecialtyFilter(spec)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition ${
                specialtyFilter === spec
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-gray-100 text-center text-gray-500">
          <p>No doctors found matching the selected filters.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-blue-600 text-sm font-semibold hover:underline mt-2 inline-block"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => {
            const status = getDutyStatus(doc);
            const waitingForDoc = activeQueue.filter((a) => a.doctorId === doc.id).length;

            return (
              <div
                key={doc.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col justify-between hover:shadow-md transition"
              >
                <div className="p-5 space-y-4">
                  {/* Doctor Info & Status Badge */}
                  <div className="flex items-start gap-4">
                    <div className="relative">
                      <img
                        src={doc.avatar || 'https://images.unsplash.com/photo-1594824813589-4081c7e997a6?w=300&auto=format&fit=crop&q=80'}
                        alt={doc.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-blue-100"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${
                          status === 'On Duty'
                            ? 'bg-green-500'
                            : status === 'In Consultation'
                            ? 'bg-amber-500'
                            : 'bg-gray-400'
                        }`}
                        title={status}
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h2 className="font-bold text-gray-800 text-base">{doc.name}</h2>
                      </div>
                      <p className="text-blue-600 text-sm font-medium">{doc.specialty}</p>
                      <p className="text-xs text-gray-400">{doc.qualification || 'MBBS, MD'}</p>
                    </div>
                  </div>

                  {/* Status & Queue Details Box */}
                  <div className="text-xs space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 font-medium">Duty Status:</span>
                      <select
                        aria-label={`Duty status for ${doc.name}`}
                        value={status}
                        onChange={(e) => handleDutyStatusChange(doc.id, e.target.value)}
                        className={`text-xs font-semibold rounded px-2 py-1 border bg-white cursor-pointer ${
                          status === 'On Duty'
                            ? 'text-green-700 border-green-200'
                            : status === 'In Consultation'
                            ? 'text-amber-700 border-amber-200'
                            : 'text-gray-600 border-gray-200'
                        }`}
                      >
                        <option value="On Duty">🟢 On Duty</option>
                        <option value="In Consultation">🟡 In Consultation</option>
                        <option value="Off Duty">⚪ Off Duty</option>
                      </select>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-400">Queue Load:</span>
                      <span className={`font-semibold ${waitingForDoc > 0 ? 'text-amber-600' : 'text-gray-600'}`}>
                        {waitingForDoc} {waitingForDoc === 1 ? 'patient' : 'patients'} waiting
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-400">Clinic Room:</span>
                      <span className="font-medium text-gray-700 truncate max-w-[170px]" title={doc.clinicAddress || 'Suite 201'}>
                        {doc.clinicAddress || 'OPD Suite 201'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-400">Shift / Hours:</span>
                      <span className="font-medium text-gray-700 truncate max-w-[170px]" title={formatAvailability(doc.availability)}>
                        {formatAvailability(doc.availability)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-400">Consultation Fee:</span>
                      <span className="font-semibold text-green-700">${doc.consultationFee || doc.fee || 50}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2">
                  <Link
                    to={`/doctor/${doc.id}`}
                    className="flex-1 text-center bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-medium py-2 rounded-lg transition"
                  >
                    Profile & Bio
                  </Link>
                  <Link
                    to={`/book?doctor=${doc.id}`}
                    className={`flex-1 text-center text-xs font-semibold py-2 rounded-lg transition ${
                      status === 'Off Duty'
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {status === 'Off Duty' ? 'Off Duty' : 'Book Now'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
