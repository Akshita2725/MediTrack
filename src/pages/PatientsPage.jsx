import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

const getMedicalSummary = (patient) => {
  if (patient.medicalHistory) return patient.medicalHistory;
  if (Array.isArray(patient.conditions) && patient.conditions.length > 0) {
    return patient.conditions.join(', ');
  }
  return 'None';
};

export function PatientsPage() {
  const { patients } = useApp();
  const [search, setSearch] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');

  const debouncedSearch = useDebounce(search, 400);

  const bloodGroups = useMemo(() => {
    const groups = new Set(patients.map((p) => p.bloodGroup).filter(Boolean));
    return ['All', ...Array.from(groups).sort()];
  }, [patients]);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setBloodGroupFilter('All');
    setGenderFilter('All');
    setSortBy('name-asc');
  }, []);

  const hasActiveFilters =
    search.trim() !== '' ||
    bloodGroupFilter !== 'All' ||
    genderFilter !== 'All' ||
    sortBy !== 'name-asc';

  const filteredPatients = useMemo(() => {
    const q = (search.trim() === '' ? '' : debouncedSearch).trim().toLowerCase();

    const filtered = patients.filter((patient) => {
      const matchesBloodGroup =
        bloodGroupFilter === 'All' || (patient.bloodGroup || 'O+') === bloodGroupFilter;
      const matchesGender =
        genderFilter === 'All' || (patient.gender || 'N/A') === genderFilter;

      if (!matchesBloodGroup || !matchesGender) return false;
      if (!q) return true;

      const summary = getMedicalSummary(patient).toLowerCase();
      return (
        patient.name.toLowerCase().includes(q) ||
        (patient.contact && patient.contact.toLowerCase().includes(q)) ||
        (patient.email && patient.email.toLowerCase().includes(q)) ||
        summary.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'age-asc':
          return (Number(a.age) || 0) - (Number(b.age) || 0);
        case 'age-desc':
          return (Number(b.age) || 0) - (Number(a.age) || 0);
        case 'visit-desc':
          return (b.lastVisit || '').localeCompare(a.lastVisit || '');
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [patients, debouncedSearch, bloodGroupFilter, genderFilter, sortBy]);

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

      {/* Search, Filter & Sort Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <input
          type="text"
          aria-label="Search patients"
          placeholder="Search patient by name, phone, email or condition..."
          value={search}
          onChange={handleSearchChange}
          className="w-full lg:flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by blood group"
            value={bloodGroupFilter}
            onChange={(e) => setBloodGroupFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {bloodGroups.map((bg) => (
              <option key={bg} value={bg}>
                {bg === 'All' ? 'All Blood Groups' : `Blood: ${bg}`}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by gender"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            aria-label="Sort patients"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
            <option value="age-asc">Sort: Age (Low–High)</option>
            <option value="age-desc">Sort: Age (High–Low)</option>
            <option value="visit-desc">Sort: Recent Visit</option>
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

      {/* Patient Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filteredPatients.length === 0 ? (
          <div className="p-8 text-center text-gray-500 space-y-2">
            <p>No patients found matching your search or filters.</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-blue-600 text-sm font-semibold hover:underline"
              >
                Reset all filters
              </button>
            )}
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
                      {getMedicalSummary(patient)}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <Link
                        to={`/patient/${patient.id}`}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1.5 rounded transition inline-block font-medium"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/book"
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
