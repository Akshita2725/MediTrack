import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

const STATUS_OPTIONS = [
  'All',
  'Scheduled',
  'Waiting',
  'In Consultation',
  'In Progress',
  'Completed',
  'Cancelled'
];

export function AppointmentsPage() {
  const { appointments, updateAppointmentStatus } = useApp();
  const [filter, setFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('queue-asc');

  const debouncedSearch = useDebounce(search, 400);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleStatusUpdate = useCallback(
    (id, newStatus) => {
      updateAppointmentStatus(id, newStatus);
    },
    [updateAppointmentStatus]
  );

  const handleResetFilters = useCallback(() => {
    setFilter('All');
    setTypeFilter('All');
    setSearch('');
    setSortBy('queue-asc');
  }, []);

  const hasActiveFilters =
    filter !== 'All' ||
    typeFilter !== 'All' ||
    search.trim() !== '' ||
    sortBy !== 'queue-asc';

  // Filter and sort appointments using debounced search
  const filteredAppointments = useMemo(() => {
    const q = (search.trim() === '' ? '' : debouncedSearch).trim().toLowerCase();

    const filtered = appointments.filter((apt) => {
      const matchesStatus = filter === 'All' || apt.status === filter;
      const matchesType =
        typeFilter === 'All' || (apt.consultationType || 'In-Clinic') === typeFilter;
      if (!matchesStatus || !matchesType) return false;
      if (!q) return true;

      return (
        apt.patientName.toLowerCase().includes(q) ||
        apt.doctorName.toLowerCase().includes(q) ||
        (apt.doctorSpecialty && apt.doctorSpecialty.toLowerCase().includes(q)) ||
        (apt.symptoms && apt.symptoms.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return (b.date || '').localeCompare(a.date || '') || (b.queueNumber || 0) - (a.queueNumber || 0);
        case 'date-asc':
          return (a.date || '').localeCompare(b.date || '') || (a.queueNumber || 0) - (b.queueNumber || 0);
        case 'patient-asc':
          return a.patientName.localeCompare(b.patientName);
        case 'status-asc':
          return (a.status || '').localeCompare(b.status || '');
        case 'queue-asc':
        default:
          return (a.queueNumber || 0) - (b.queueNumber || 0);
      }
    });
  }, [appointments, filter, typeFilter, debouncedSearch, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
          <p className="text-gray-500 text-sm">View, track, and update patient appointments</p>
        </div>
        <Link
          to="/book"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm text-center transition"
        >
          + Book New Appointment
        </Link>
      </div>

      {/* Filter, Search and Sort Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          <input
            type="text"
            aria-label="Search appointments"
            placeholder="Search by patient, doctor, specialty or symptoms..."
            value={search}
            onChange={handleSearchChange}
            className="w-full md:w-80 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by consultation type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Types</option>
              <option value="In-Clinic">In-Clinic</option>
              <option value="Tele-Consultation">Tele-Consultation</option>
              <option value="In-Person">In-Person</option>
              <option value="Video">Video</option>
            </select>

            <select
              aria-label="Sort appointments"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="queue-asc">Sort: Queue #</option>
              <option value="date-desc">Sort: Date (Newest)</option>
              <option value="date-asc">Sort: Date (Oldest)</option>
              <option value="patient-asc">Sort: Patient (A–Z)</option>
              <option value="status-asc">Sort: Status (A–Z)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Status filter buttons */}
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List / Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filteredAppointments.length === 0 ? (
          <div className="p-8 text-center text-gray-500 space-y-2">
            <p>No appointments found matching your search.</p>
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
                  <th className="p-3">Queue</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Date & Time</th>
                  <th className="p-3">Symptoms</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Change Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-blue-600">#{apt.queueNumber}</td>
                    <td className="p-3 font-medium text-gray-900">{apt.patientName}</td>
                    <td className="p-3 text-gray-700">{apt.doctorName}</td>
                    <td className="p-3 text-gray-600">
                      <div>{apt.date}</div>
                      <div className="text-xs text-gray-400">{apt.time}</div>
                    </td>
                    <td className="p-3 text-gray-600 max-w-xs truncate">{apt.symptoms || 'General Checkup'}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          apt.status === 'Completed'
                            ? 'bg-green-100 text-green-800'
                            : apt.status === 'Cancelled'
                            ? 'bg-red-100 text-red-800'
                            : apt.status === 'In Progress' || apt.status === 'In Consultation'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        aria-label={`Change status for ${apt.patientName}`}
                        value={apt.status}
                        onChange={(e) => handleStatusUpdate(apt.id, e.target.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Waiting">Waiting</option>
                        <option value="In Consultation">In Consultation</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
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
