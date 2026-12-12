import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteRegistration,
  updateRegistration,
} from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type { RegistrationRecord, SymposiumEvent } from '../../types';
import { buildRegistrationsCSV, downloadCSV } from '../../utils/validation';

interface RegistrationsTabProps {
  registrations: RegistrationRecord[];
  events: SymposiumEvent[];
}

export const RegistrationsTab: React.FC<RegistrationsTabProps> = ({
  registrations,
  events,
}) => {
  const { showToast } = useToast();

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [exportEventId, setExportEventId] = useState('');

  // Modals
  const [viewing, setViewing] = useState<RegistrationRecord | null>(null);
  const [editing, setEditing] = useState<RegistrationRecord | null>(null);
  const [deleting, setDeleting] = useState<RegistrationRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const uniqueColleges = useMemo(
    () => Array.from(new Set(registrations.map((r) => r.collegeName))).sort(),
    [registrations]
  );
  const uniqueDepartments = useMemo(
    () => Array.from(new Set(registrations.map((r) => r.department))).sort(),
    [registrations]
  );
  const uniqueYears = useMemo(
    () => Array.from(new Set(registrations.map((r) => r.year))).sort(),
    [registrations]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((r) => {
      if (
        q &&
        !r.studentName.toLowerCase().includes(q) &&
        !r.registrationId.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (eventFilter && r.eventId !== eventFilter) return false;
      if (collegeFilter && r.collegeName !== collegeFilter) return false;
      if (departmentFilter && r.department !== departmentFilter) return false;
      if (yearFilter && r.year !== yearFilter) return false;
      if (dateFilter && r.createdAt.slice(0, 10) !== dateFilter) return false;
      return true;
    });
  }, [
    registrations,
    searchQuery,
    eventFilter,
    collegeFilter,
    departmentFilter,
    yearFilter,
    dateFilter,
  ]);

  const handleExportAll = () => {
    const csv = buildRegistrationsCSV(filtered);
    downloadCSV(csv, `aiqubit-registrations-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast(`Exported ${filtered.length} registrations to CSV.`, 'success');
  };

  const handleExportEventWise = () => {
    if (!exportEventId) {
      showToast('Select an event to export its registration list.', 'info');
      return;
    }
    const subset = registrations.filter((r) => r.eventId === exportEventId);
    const evName =
      events.find((e) => e.eventId === exportEventId)?.eventName ?? exportEventId;
    const slug = evName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const csv = buildRegistrationsCSV(subset);
    downloadCSV(csv, `aiqubit-${slug}-registrations.csv`);
    showToast(`Exported ${subset.length} records for ${evName}.`, 'success');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await updateRegistration(editing.registrationId, {
        studentName: editing.studentName,
        collegeName: editing.collegeName,
        department: editing.department,
        year: editing.year,
        phone: editing.phone,
        teamName: editing.teamName,
        registrationStatus: editing.registrationStatus,
      });
      showToast(`Updated registration ${editing.registrationId}.`, 'success');
      setEditing(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update registration.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteRegistration(deleting);
      showToast(`Deleted registration ${deleting.registrationId}.`, 'success');
      setDeleting(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete registration.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setEventFilter('');
    setCollegeFilter('');
    setDepartmentFilter('');
    setYearFilter('');
    setDateFilter('');
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Exports */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-950 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Registration Records ({filtered.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Search, filter, edit, print, or export student registrations directly from
            Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <select
              value={exportEventId}
              onChange={(e) => setExportEventId(e.target.value)}
              className="rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            >
              <option value="">Select event for CSV...</option>
              {events.map((ev) => (
                <option key={ev.eventId} value={ev.eventId}>
                  {ev.eventName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleExportEventWise}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Event CSV
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export Filtered / All CSV
          </button>
        </div>
      </div>

      {/* Filters Grid */}
      <div className="grid gap-3 rounded-2xl border border-white/10 bg-zinc-950 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student name or Reg ID..."
            className="w-full rounded-xl border border-white/15 bg-black py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
          />
        </div>

        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
        >
          <option value="">All Events</option>
          {events.map((ev) => (
            <option key={ev.eventId} value={ev.eventId}>
              {ev.eventName}
            </option>
          ))}
        </select>

        <select
          value={collegeFilter}
          onChange={(e) => setCollegeFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
        >
          <option value="">All Colleges</option>
          {uniqueColleges.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
        >
          <option value="">All Departments</option>
          {uniqueDepartments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black px-2.5 py-2 text-xs text-white focus:border-white focus:outline-none"
          >
            <option value="">All Years</option>
            {uniqueYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black px-2.5 py-2 text-xs text-white focus:border-white focus:outline-none"
            title="Filter by registration date"
          />
        </div>

        {(searchQuery ||
          eventFilter ||
          collegeFilter ||
          departmentFilter ||
          yearFilter ||
          dateFilter) && (
          <div className="sm:col-span-2 lg:col-span-6 flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-zinc-400 underline hover:text-white"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-black/70 text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-3.5">Registration ID</th>
                <th className="px-4 py-3.5">Student Name</th>
                <th className="px-4 py-3.5">College Name</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Year</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Event Name</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Team Name</th>
                <th className="px-4 py-3.5">Reg Date</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-4 py-12 text-center text-zinc-500">
                    No registration records match your current criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.registrationId} className="hover:bg-white/[0.03]">
                    <td className="font-mono-code px-4 py-3 font-semibold text-white">
                      {rec.registrationId}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">
                      {rec.studentName}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{rec.collegeName}</td>
                    <td className="px-4 py-3 text-zinc-300">{rec.department}</td>
                    <td className="px-4 py-3 text-zinc-300">{rec.year}</td>
                    <td className="px-4 py-3 text-zinc-400">{rec.email}</td>
                    <td className="px-4 py-3 text-zinc-300">{rec.phone}</td>
                    <td className="px-4 py-3 font-medium text-white">
                      {rec.eventName}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{rec.participationType}</td>
                    <td className="px-4 py-3 text-zinc-300">{rec.teamName || '—'}</td>
                    <td className="px-4 py-3 text-zinc-400">
                      {new Date(rec.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(rec)}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:border-white/30 hover:text-white"
                          title="View & Print Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing({ ...rec })}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:border-white/30 hover:text-white"
                          title="Edit Registration"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(rec)}
                          className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:border-red-500/50 hover:text-red-300"
                          title="Delete Registration"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View & Print Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="print-card relative w-full max-w-xl rounded-2xl border border-white/20 bg-zinc-950 p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setViewing(null)}
              className="no-print absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
              AIQUBIT Student Registration Record
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              {viewing.studentName}
            </h3>
            <p className="font-mono-code text-xs text-zinc-400">
              ID: {viewing.registrationId} • Status: {viewing.registrationStatus}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">College</span>
                <div className="mt-0.5 font-medium text-white">{viewing.collegeName}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">Department &amp; Year</span>
                <div className="mt-0.5 font-medium text-white">
                  {viewing.department} ({viewing.year})
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">Email</span>
                <div className="mt-0.5 font-medium text-white">{viewing.email}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">Phone</span>
                <div className="mt-0.5 font-medium text-white">{viewing.phone}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">Event</span>
                <div className="mt-0.5 font-medium text-white">{viewing.eventName}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black p-3">
                <span className="text-zinc-500">Participation</span>
                <div className="mt-0.5 font-medium text-white">
                  {viewing.participationType}
                </div>
              </div>
            </div>

            {viewing.participationType === 'Team' && (
              <div className="mt-4 rounded-xl border border-white/10 bg-black p-4 text-xs">
                <div className="font-semibold text-white">
                  Team: {viewing.teamName}
                </div>
                {viewing.teamLeader && (
                  <div className="mt-1 text-zinc-400">
                    Leader: {viewing.teamLeader.name} ({viewing.teamLeader.phone})
                  </div>
                )}
                {viewing.teamMembers.length > 0 && (
                  <ul className="mt-2 list-disc pl-4 text-zinc-300">
                    {viewing.teamMembers.map((m, i) => (
                      <li key={i}>
                        {m.name}{' '}
                        {[m.department, m.year, m.phone].filter(Boolean).join(' • ')}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="no-print mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-zinc-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Student Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-2xl border border-white/20 bg-zinc-950 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Edit Registration ({editing.registrationId})
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] text-zinc-400">Student Name</label>
                <input
                  type="text"
                  required
                  value={editing.studentName}
                  onChange={(e) =>
                    setEditing({ ...editing, studentName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">College Name</label>
                <input
                  type="text"
                  required
                  value={editing.collegeName}
                  onChange={(e) =>
                    setEditing({ ...editing, collegeName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Department</label>
                <input
                  type="text"
                  required
                  value={editing.department}
                  onChange={(e) =>
                    setEditing({ ...editing, department: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Academic Year</label>
                <input
                  type="text"
                  required
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Phone</label>
                <input
                  type="tel"
                  required
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400">Status</label>
                <select
                  value={editing.registrationStatus}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      registrationStatus: e.target.value as 'confirmed' | 'cancelled',
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                >
                  <option value="confirmed">confirmed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
              {editing.participationType === 'Team' && (
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-zinc-400">Team Name</label>
                  <input
                    type="text"
                    value={editing.teamName}
                    onChange={(e) => setEditing({ ...editing, teamName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-zinc-950 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Delete Registration?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Are you sure you want to delete{' '}
              <strong className="text-white">{deleting.studentName}</strong> (
              {deleting.registrationId}) for{' '}
              <strong className="text-white">{deleting.eventName}</strong>? This will also
              clear the duplicate-registration lock for this student and event.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmDelete}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
