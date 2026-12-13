import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

export function PrescriptionsListPage() {
  const { prescriptions } = useApp();
  const [search, setSearch] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');

  const debouncedSearch = useDebounce(search, 400);

  const doctorOptions = useMemo(() => {
    const names = new Set(prescriptions.map((rx) => rx.doctorName).filter(Boolean));
    return ['All', ...Array.from(names)];
  }, [prescriptions]);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setDoctorFilter('All');
    setSortBy('date-desc');
  }, []);

  const hasActiveFilters =
    search.trim() !== '' || doctorFilter !== 'All' || sortBy !== 'date-desc';

  const filtered = useMemo(() => {
    const q = (search.trim() === '' ? '' : debouncedSearch).trim().toLowerCase();

    const list = prescriptions.filter((rx) => {
      const matchesDoctor = doctorFilter === 'All' || rx.doctorName === doctorFilter;
      if (!matchesDoctor) return false;
      if (!q) return true;

      const medMatch = Array.isArray(rx.medicines)
        ? rx.medicines.some((m) => (m.name || m).toLowerCase().includes(q))
        : false;

      return (
        rx.patientName.toLowerCase().includes(q) ||
        (rx.doctorName && rx.doctorName.toLowerCase().includes(q)) ||
        (rx.diagnosis && rx.diagnosis.toLowerCase().includes(q)) ||
        medMatch
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return (a.date || '').localeCompare(b.date || '');
        case 'patient-asc':
          return a.patientName.localeCompare(b.patientName);
        case 'date-desc':
        default:
          return (b.date || '').localeCompare(a.date || '');
      }
    });
  }, [prescriptions, debouncedSearch, doctorFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
          <p className="text-gray-500 text-sm">Review, issue, and print patient medication records</p>
        </div>
        <Link
          to="/prescriptions/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm text-center transition"
        >
          + Create New Prescription
        </Link>
      </div>

      {/* Search, Filter & Sort Input */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <input
          type="text"
          aria-label="Search prescriptions"
          placeholder="Search by patient name, doctor, diagnosis, or medicine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by prescribing doctor"
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {doctorOptions.map((doc) => (
              <option key={doc} value={doc}>
                {doc === 'All' ? 'All Doctors' : doc}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort prescriptions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date-desc">Sort: Newest First</option>
            <option value="date-asc">Sort: Oldest First</option>
            <option value="patient-asc">Sort: Patient (A–Z)</option>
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

      {/* Prescriptions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-500 space-y-2">
            <p>No prescriptions found.</p>
            <div className="flex items-center justify-center gap-4">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-blue-600 text-sm font-semibold hover:underline"
                >
                  Reset filters
                </button>
              )}
              <Link to="/prescriptions/new" className="text-blue-600 text-sm font-medium hover:underline inline-block">
                Issue your first prescription
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                <tr>
                  <th className="p-3">Rx #</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Diagnosis</th>
                  <th className="p-3">Medicines</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((rx) => (
                  <tr key={rx.id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs font-semibold text-blue-600">{rx.id}</td>
                    <td className="p-3 font-medium text-gray-900">{rx.patientName}</td>
                    <td className="p-3 text-gray-700">{rx.doctorName}</td>
                    <td className="p-3 text-gray-600">{rx.date}</td>
                    <td className="p-3 text-gray-800 font-medium">{rx.diagnosis || 'Clinical review'}</td>
                    <td className="p-3 text-gray-600 text-xs">
                      {Array.isArray(rx.medicines)
                        ? rx.medicines.map((m) => m.name || m).join(', ')
                        : 'Medicines prescribed'}
                    </td>
                    <td className="p-3 text-right">
                      <Link
                        to={`/prescriptions/${rx.id}`}
                        className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-1.5 rounded transition inline-block"
                      >
                        View & Print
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
