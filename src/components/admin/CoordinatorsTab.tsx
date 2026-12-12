import React, { useState } from 'react';
import { Edit3, Mail, Phone, Plus, Trash2, X } from 'lucide-react';
import { deleteCoordinator, saveCoordinator } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type { Coordinator, SymposiumEvent } from '../../types';
import {
  normalizeIndianPhone,
  validateEmail,
  validateIndianPhone,
} from '../../utils/validation';

interface CoordinatorsTabProps {
  coordinators: Coordinator[];
  events: SymposiumEvent[];
}

const EMPTY_COORD: Coordinator = {
  coordinatorId: '',
  name: '',
  department: '',
  phone: '',
  email: '',
  assignedEvents: [],
};

export const CoordinatorsTab: React.FC<CoordinatorsTabProps> = ({
  coordinators,
  events,
}) => {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<Coordinator>(EMPTY_COORD);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Coordinator | null>(null);

  const eventMap = new Map(events.map((e) => [e.eventId, e.eventName]));

  const openCreate = () => {
    setIsNew(true);
    setForm(EMPTY_COORD);
    setModalOpen(true);
  };

  const openEdit = (coord: Coordinator) => {
    setIsNew(false);
    setForm({ ...coord });
    setModalOpen(true);
  };

  const toggleEvent = (eventId: string) => {
    setForm((prev) => ({
      ...prev,
      assignedEvents: prev.assignedEvents.includes(eventId)
        ? prev.assignedEvents.filter((id) => id !== eventId)
        : [...prev.assignedEvents, eventId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.department.trim()) {
      showToast('Coordinator name and department are required.', 'error');
      return;
    }
    if (!validateIndianPhone(form.phone)) {
      showToast('Enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    if (!validateEmail(form.email)) {
      showToast('Enter a valid coordinator email address.', 'error');
      return;
    }

    const id = isNew
      ? 'coord-' +
        form.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        Math.random().toString(36).slice(2, 6)
      : form.coordinatorId;

    setSaving(true);
    try {
      await saveCoordinator(
        {
          ...form,
          coordinatorId: id,
          name: form.name.trim(),
          department: form.department.trim(),
          phone: normalizeIndianPhone(form.phone),
          email: form.email.trim().toLowerCase(),
        },
        events
      );
      showToast(
        isNew
          ? `Added coordinator ${form.name}.`
          : `Updated coordinator ${form.name}.`,
        'success'
      );
      setModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save coordinator.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteCoordinator(deleteTarget.coordinatorId, events);
      showToast(`Deleted coordinator ${deleteTarget.name}.`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete coordinator.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Coordinator Management ({coordinators.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Add coordinators, update contact details, and assign them to events.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          Add Coordinator
        </button>
      </div>

      {coordinators.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-950 p-10 text-center text-sm text-zinc-400">
          No coordinators added yet. Click &ldquo;Add Coordinator&rdquo; to create one.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coordinators.map((coord) => (
            <div
              key={coord.coordinatorId}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950 p-5"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {coord.name}
                    </h3>
                    <p className="text-xs text-zinc-400">{coord.department}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(coord)}
                      className="rounded-lg border border-white/15 p-1.5 text-zinc-300 hover:text-white"
                      title="Edit coordinator"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(coord)}
                      className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:text-red-300"
                      title="Delete coordinator"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-zinc-500" />
                    {coord.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-zinc-500" />
                    {coord.email}
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Assigned Events
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {coord.assignedEvents.length > 0 ? (
                      coord.assignedEvents.map((eid) => (
                        <span
                          key={eid}
                          className="rounded-md border border-white/15 bg-black px-2 py-0.5 text-[11px] text-zinc-200"
                        >
                          {eventMap.get(eid) ?? eid}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500">None assigned</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/20 bg-zinc-950 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {isNew ? 'Add Coordinator' : `Edit ${form.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Coordinator Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Department *
                </label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="e.g., AI & DS"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="coord@college.edu"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Assign to Events
                </label>
                <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-white/10 bg-black p-3 sm:grid-cols-2">
                  {events.map((ev) => (
                    <label
                      key={ev.eventId}
                      className="flex cursor-pointer items-center gap-2 text-xs text-zinc-200"
                    >
                      <input
                        type="checkbox"
                        checked={form.assignedEvents.includes(ev.eventId)}
                        onChange={() => toggleEvent(ev.eventId)}
                      />
                      <span>{ev.eventName}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Coordinator'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-zinc-950 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Delete Coordinator?
            </h3>
            <p className="mt-2 text-xs text-zinc-400">
              Remove <strong className="text-white">{deleteTarget.name}</strong> from
              coordinators and unassign them from events?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
