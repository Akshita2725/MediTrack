import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export function PatientsPage() {
  const { patients } = useApp();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleSortChange = useCallback((e) => {
    setSortBy(e.target.value);
  }, []);

  const matchesPatient = useCallback((patient, query) => {
    if (!query) return true;
    const conditionsText = Array.isArray(patient.conditions)
      ? patient.conditions.join(' ').toLowerCase()
      : '';
    return (
      (patient.name && patient.name.toLowerCase().includes(query)) ||
      (patient.contact && patient.contact.toLowerCase().includes(query)) ||
      (patient.email && patient.email.toLowerCase().includes(query)) ||
      (patient.medicalHistory && patient.medicalHistory.toLowerCase().includes(query)) ||
      conditionsText.includes(query)
    );
  }, []);

  const comparePatients = useCallback((a, b) => {
    switch (sortBy) {
      case 'name-desc':
        return (b.name || '').localeCompare(a.name || '');
      case 'age-asc':
        return (Number(a.age) || 0) - (Number(b.age) || 0);
      case 'age-desc':
        return (Number(b.age) || 0) - (Number(a.age) || 0);
      case 'name-asc':
      default:
        return (a.name || '').localeCompare(b.name || '');
    }
  }, [sortBy]);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients
      .filter((patient) => matchesPatient(patient, query))
      .sort(comparePatients);
  }, [patients, search, matchesPatient, comparePatients]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Patients Directory</h1>
          <p className="text-gray-500 text-sm">View registered patients and their medical records</p>
        </div>
        <Link
          to="/register"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm text-center transition"
        >
          + Register New Patient
        </Link>
      </div>

      {/* Search & Sort Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          placeholder="Search patient by name, phone or medical condition..."
          value={search}
          onChange={handleSearchChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
        />
        <select
          aria-label="Sort patients"
          value={sortBy}
          onChange={handleSortChange}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 shrink-0"
        >
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="age-asc">Age (Youngest first)</option>
          <option value="age-desc">Age (Oldest first)</option>
        </select>
      </div>

      {/* Patient Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filteredPatients.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>No patients found matching your search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                <tr>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Age / Gender</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Blood Group</th>
                  <th className="p-3">Medical History</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="p-3">
                      <div className="font-semibold text-gray-900">{patient.name}</div>
                      <div className="text-xs text-gray-400">{patient.email || 'No email provided'}</div>
                    </td>
                    <td className="p-3 text-gray-700">
                      {patient.age} yrs / {patient.gender || 'N/A'}
                    </td>
                    <td className="p-3 text-gray-600">{patient.contact || 'N/A'}</td>
                    <td className="p-3">
                      <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-semibold">
                        {patient.bloodGroup || 'O+'}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600 max-w-xs truncate">
                      {patient.medicalHistory ||
                        (Array.isArray(patient.conditions) && patient.conditions.length > 0
                          ? patient.conditions.join(', ')
                          : 'None')}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <Link
                        to={`/patient/${patient.id}`}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1.5 rounded transition inline-block font-medium"
                      >
                        Profile
                      </Link>
                      <Link
                        to={`/book`}
                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded transition inline-block font-medium"
                      >
                        Book
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
