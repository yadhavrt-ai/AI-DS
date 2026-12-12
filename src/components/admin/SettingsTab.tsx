import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { saveSettings } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type { RegistrationOpenStatus, SymposiumSettings } from '../../types';

interface SettingsTabProps {
  settings: SymposiumSettings;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState<SymposiumSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings(form);
      showToast('Symposium settings saved and published.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update settings.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8"
    >
      <h2 className="font-display text-lg font-semibold text-white">
        Symposium Configuration &amp; Countdown Timer
      </h2>
      <p className="mt-1 text-xs text-zinc-400">
        Changes here automatically update the Hero countdown timer, venue, contact details,
        and global registration availability.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Symposium Name
          </label>
          <input
            type="text"
            required
            value={form.symposiumName}
            onChange={(e) => setForm({ ...form, symposiumName: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            College / Department Name
          </label>
          <input
            type="text"
            required
            value={form.collegeName}
            onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Event Date &amp; Time (Drives Countdown)
          </label>
          <input
            type="datetime-local"
            required
            value={toDatetimeLocalValue(form.eventDate)}
            onChange={(e) =>
              setForm({
                ...form,
                eventDate: new Date(e.target.value).toISOString(),
              })
            }
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Registration Deadline
          </label>
          <input
            type="datetime-local"
            required
            value={toDatetimeLocalValue(form.registrationDeadline)}
            onChange={(e) =>
              setForm({
                ...form,
                registrationDeadline: new Date(e.target.value).toISOString(),
              })
            }
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Venue
          </label>
          <input
            type="text"
            required
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Global Registration Status
          </label>
          <select
            value={form.registrationStatus}
            onChange={(e) =>
              setForm({
                ...form,
                registrationStatus: e.target.value as RegistrationOpenStatus,
              })
            }
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          >
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Contact Email
          </label>
          <input
            type="email"
            required
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-zinc-400">
            Contact Phone
          </label>
          <input
            type="text"
            required
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-black hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};
