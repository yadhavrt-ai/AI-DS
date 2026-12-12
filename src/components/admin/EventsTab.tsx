import React, { useState } from 'react';
import { Edit3, Lock, Plus, Trash2, Unlock, X } from 'lucide-react';
import { deleteEvent, saveEvent } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type {
  Coordinator,
  EventCategory,
  ParticipationOption,
  RegistrationOpenStatus,
  SymposiumEvent,
} from '../../types';

interface EventsTabProps {
  events: SymposiumEvent[];
  coordinators: Coordinator[];
}

interface EventFormState {
  eventId: string;
  eventName: string;
  category: EventCategory;
  description: string;
  participationType: ParticipationOption;
  minTeamSize: number;
  maxTeamSize: number;
  teamRuleLabel: string;
  registrationFee: number;
  coordinatorIds: string[];
  registrationStatus: RegistrationOpenStatus;
}

const EMPTY_FORM: EventFormState = {
  eventId: '',
  eventName: '',
  category: 'Technical',
  description: '',
  participationType: 'Individual',
  minTeamSize: 1,
  maxTeamSize: 1,
  teamRuleLabel: '',
  registrationFee: 200,
  coordinatorIds: [],
  registrationStatus: 'open',
};

export const EventsTab: React.FC<EventsTabProps> = ({ events, coordinators }) => {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<EventFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SymposiumEvent | null>(null);

  const openCreate = () => {
    setIsNew(true);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (ev: SymposiumEvent) => {
    setIsNew(false);
    setForm({
      eventId: ev.eventId,
      eventName: ev.eventName,
      category: ev.category,
      description: ev.description,
      participationType: ev.participationType,
      minTeamSize: ev.minTeamSize ?? (ev.participationType === 'Team' ? 2 : 1),
      maxTeamSize: ev.maxTeamSize,
      teamRuleLabel: ev.teamRuleLabel ?? '',
      registrationFee: ev.registrationFee,
      coordinatorIds: ev.coordinatorIds,
      registrationStatus: ev.registrationStatus,
    });
    setModalOpen(true);
  };

  const toggleCoordinator = (coordId: string) => {
    setForm((prev) => ({
      ...prev,
      coordinatorIds: prev.coordinatorIds.includes(coordId)
        ? prev.coordinatorIds.filter((id) => id !== coordId)
        : [...prev.coordinatorIds, coordId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.eventName.trim() || !form.description.trim()) {
      showToast('Event name and description are required.', 'error');
      return;
    }

    const resolvedId = isNew
      ? form.eventName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        Math.random().toString(36).slice(2, 6)
      : form.eventId;

    const normalizedMaxTeamSize =
      form.participationType === 'Individual' ? 1 : Math.max(2, Number(form.maxTeamSize));
    const normalizedMinTeamSize =
      form.participationType === 'Individual'
        ? 1
        : Math.min(normalizedMaxTeamSize, Math.max(2, Number(form.minTeamSize)));

    setSaving(true);
    try {
      await saveEvent(
        {
          ...form,
          eventId: resolvedId,
          minTeamSize: normalizedMinTeamSize,
          maxTeamSize: normalizedMaxTeamSize,
          registrationFee: Math.max(0, Number(form.registrationFee)),
        },
        isNew
      );
      showToast(
        isNew ? `Created event "${form.eventName}".` : `Updated "${form.eventName}".`,
        'success'
      );
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save event.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (ev: SymposiumEvent) => {
    const nextStatus: RegistrationOpenStatus =
      ev.registrationStatus === 'open' ? 'closed' : 'open';
    try {
      await saveEvent({ ...ev, registrationStatus: nextStatus }, false);
      showToast(`"${ev.eventName}" registrations ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteEvent(deleteTarget.eventId);
      showToast(`Deleted event "${deleteTarget.eventName}".`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete event.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Event Management ({events.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Create, edit, open/close, or delete events. Changes reflect immediately on the
            public website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          Add New Event
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {events.map((ev) => (
          <div
            key={ev.eventId}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950 p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                  {ev.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    ev.registrationStatus === 'open'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-red-500/15 text-red-300'
                  }`}
                >
                  {ev.registrationStatus}
                </span>
              </div>

              <h3 className="mt-3 font-display text-base font-bold text-white">
                {ev.eventName}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{ev.description}</p>

              <div className="mt-4 space-y-1 text-xs text-zinc-400">
                <div>
                  Participation:{' '}
                  <span className="text-white">{ev.participationType}</span> (Max{' '}
                  {ev.maxTeamSize})
                </div>
                <div>
                  Fee:{' '}
                  <span className="text-white">
                    {ev.registrationFee === 0 ? 'Free' : `₹${ev.registrationFee}`}
                  </span>
                </div>
                <div>
                  Coordinators:{' '}
                  <span className="text-white">
                    {ev.coordinatorIds.length > 0
                      ? ev.coordinatorIds
                          .map(
                            (id) =>
                              coordinators.find((c) => c.coordinatorId === id)?.name ?? id
                          )
                          .join(', ')
                      : 'Unassigned'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => handleQuickToggleStatus(ev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                {ev.registrationStatus === 'open' ? (
                  <>
                    <Lock className="h-3.5 w-3.5" /> Close
                  </>
                ) : (
                  <>
                    <Unlock className="h-3.5 w-3.5" /> Open
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(ev)}
                  className="rounded-lg border border-white/15 p-1.5 text-zinc-300 hover:text-white"
                  title="Edit event"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ev)}
                  className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:text-red-300"
                  title="Delete event"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/20 bg-zinc-950 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {isNew ? 'Create New Event' : `Edit ${form.eventName}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Event Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.eventName}
                  onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as EventCategory })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                >
                  <option value="Technical">Technical</option>
                  <option value="Non-Technical">Non-Technical</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Registration Status
                </label>
                <select
                  value={form.registrationStatus}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      registrationStatus: e.target.value as RegistrationOpenStatus,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Participation Type
                </label>
                <select
                  value={form.participationType}
                  onChange={(e) => {
                    const nextType = e.target.value as ParticipationOption;
                    setForm({
                      ...form,
                      participationType: nextType,
                      maxTeamSize:
                        nextType === 'Individual' ? 1 : Math.max(2, form.maxTeamSize),
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                >
                  <option value="Individual">Individual</option>
                  <option value="Team">Team</option>
                  <option value="Both">Both (Individual &amp; Team)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Max Team Size
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  disabled={form.participationType === 'Individual'}
                  value={form.participationType === 'Individual' ? 1 : form.maxTeamSize}
                  onChange={(e) =>
                    setForm({ ...form, maxTeamSize: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white disabled:opacity-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Registration Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.registrationFee}
                  onChange={(e) =>
                    setForm({ ...form, registrationFee: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </div>

              {coordinators.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-400">
                    Assign Coordinators
                  </label>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {coordinators.map((coord) => (
                      <label
                        key={coord.coordinatorId}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black px-3 py-2 text-xs text-zinc-200"
                      >
                        <input
                          type="checkbox"
                          checked={form.coordinatorIds.includes(coord.coordinatorId)}
                          onChange={() => toggleCoordinator(coord.coordinatorId)}
                        />
                        <span>{coord.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-white/15 px-5 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-white px-6 py-2 text-xs font-bold text-black disabled:opacity-50"
              >
                {saving ? 'Saving...' : isNew ? 'Create Event' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-zinc-950 p-6">
            <h3 className="font-display text-lg font-bold text-white">Delete Event?</h3>
            <p className="mt-2 text-xs text-zinc-400">
              Delete <strong className="text-white">{deleteTarget.eventName}</strong>?
              Students will no longer see or register for this event.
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
                {saving ? 'Deleting...' : 'Delete Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
