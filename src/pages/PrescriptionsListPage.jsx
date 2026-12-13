import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export function PrescriptionsListPage() {
  const { prescriptions } = useApp();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleSortChange = useCallback((e) => {
    setSortBy(e.target.value);
  }, []);

  const matchesSearch = useCallback((rx, query) => {
    if (!query) return true;
    return (
      (rx.patientName && rx.patientName.toLowerCase().includes(query)) ||
      (rx.doctorName && rx.doctorName.toLowerCase().includes(query)) ||
      (rx.diagnosis && rx.diagnosis.toLowerCase().includes(query))
    );
  }, []);

  const comparePrescriptions = useCallback((a, b) => {
    switch (sortBy) {
      case 'date-asc':
        return (a.date || '').localeCompare(b.date || '');
      case 'patient-asc':
        return (a.patientName || '').localeCompare(b.patientName || '');
      case 'patient-desc':
        return (b.patientName || '').localeCompare(a.patientName || '');
      case 'doctor-asc':
        return (a.doctorName || '').localeCompare(b.doctorName || '');
      case 'date-desc':
      default:
        return (b.date || '').localeCompare(a.date || '');
    }
  }, [sortBy]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return prescriptions
      .filter((rx) => matchesSearch(rx, query))
      .sort(comparePrescriptions);
  }, [prescriptions, search, matchesSearch, comparePrescriptions]);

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

      {/* Search & Sort Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          placeholder="Search by patient name, doctor, or diagnosis..."
          value={search}
          onChange={handleSearchChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
        />
        <select
          aria-label="Sort prescriptions"
          value={sortBy}
          onChange={handleSortChange}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 shrink-0"
        >
          <option value="date-desc">Date (Newest first)</option>
          <option value="date-asc">Date (Oldest first)</option>
          <option value="patient-asc">Patient (A-Z)</option>
          <option value="patient-desc">Patient (Z-A)</option>
          <option value="doctor-asc">Doctor (A-Z)</option>
        </select>
      </div>

      {/* Prescriptions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>No prescriptions found.</p>
            <Link to="/prescriptions/new" className="text-blue-600 text-sm font-medium hover:underline mt-2 inline-block">
              Issue your first prescription
            </Link>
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
