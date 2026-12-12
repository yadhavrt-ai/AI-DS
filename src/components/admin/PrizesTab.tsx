import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Plus, Trash2, Trophy } from 'lucide-react';
import { deletePrize, savePrize } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import type { PrizeDistribution, SymposiumEvent } from '../../types';
import { formatINR, validatePrizeDistribution } from '../../utils/validation';

interface PrizesTabProps {
  prizes: PrizeDistribution[];
  events: SymposiumEvent[];
}

export const PrizesTab: React.FC<PrizesTabProps> = ({ prizes, events }) => {
  const { showToast } = useToast();

  const existingOverall = prizes.find((p) => p.prizeId === 'overall' || !p.eventId);

  const [totalPool, setTotalPool] = useState<string>('50000');
  const [firstPrize, setFirstPrize] = useState<string>('');
  const [secondPrize, setSecondPrize] = useState<string>('');
  const [thirdPrize, setThirdPrize] = useState<string>('');
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [savingOverall, setSavingOverall] = useState(false);

  // Event-wise prize state
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [evTotal, setEvTotal] = useState<string>('');
  const [evFirst, setEvFirst] = useState<string>('');
  const [evSecond, setEvSecond] = useState<string>('');
  const [evThird, setEvThird] = useState<string>('');
  const [evPublished, setEvPublished] = useState<boolean>(true);
  const [savingEventPrize, setSavingEventPrize] = useState(false);

  useEffect(() => {
    if (!existingOverall) return;
    setTotalPool(String(existingOverall.totalPrizePool ?? 50000));
    setFirstPrize(
      existingOverall.firstPrize !== null ? String(existingOverall.firstPrize) : ''
    );
    setSecondPrize(
      existingOverall.secondPrize !== null ? String(existingOverall.secondPrize) : ''
    );
    setThirdPrize(
      existingOverall.thirdPrize !== null ? String(existingOverall.thirdPrize) : ''
    );
    setIsPublished(existingOverall.isPublished);
  }, [existingOverall]);

  const parsedTotal = Number(totalPool) || 0;
  const parsedFirst = firstPrize === '' ? null : Number(firstPrize);
  const parsedSecond = secondPrize === '' ? null : Number(secondPrize);
  const parsedThird = thirdPrize === '' ? null : Number(thirdPrize);

  const overallValidation = validatePrizeDistribution(
    parsedTotal,
    parsedFirst,
    parsedSecond,
    parsedThird
  );

  const currentSum =
    (parsedFirst ?? 0) + (parsedSecond ?? 0) + (parsedThird ?? 0);

  const handleSaveOverall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTotal !== 50000) {
      showToast(
        'Overall symposium prize pool must equal ₹50,000 as configured for AIQUBIT 2027.',
        'error'
      );
      return;
    }
    if (!overallValidation.valid) {
      showToast(overallValidation.error ?? 'Invalid prize distribution.', 'error');
      return;
    }

    setSavingOverall(true);
    try {
      await savePrize({
        prizeId: 'overall',
        title: 'AIQUBIT 2027 Total Prize Pool',
        totalPrizePool: parsedTotal,
        firstPrize: parsedFirst,
        secondPrize: parsedSecond,
        thirdPrize: parsedThird,
        eventId: null,
        isPublished,
      });
      showToast('Overall ₹10,000 prize distribution saved!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save prizes.', 'error');
    } finally {
      setSavingOverall(false);
    }
  };

  const handleSaveEventPrize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) {
      showToast('Select an event first.', 'error');
      return;
    }
    const t = Number(evTotal);
    const f = evFirst === '' ? null : Number(evFirst);
    const s = evSecond === '' ? null : Number(evSecond);
    const th = evThird === '' ? null : Number(evThird);
    const check = validatePrizeDistribution(t, f, s, th);
    if (!check.valid) {
      showToast(check.error ?? 'Invalid event prize amounts.', 'error');
      return;
    }

    const evName =
      events.find((ev) => ev.eventId === selectedEventId)?.eventName ?? selectedEventId;

    setSavingEventPrize(true);
    try {
      await savePrize({
        prizeId: `event-${selectedEventId}`,
        title: `${evName} Prize Pool`,
        totalPrizePool: t,
        firstPrize: f,
        secondPrize: s,
        thirdPrize: th,
        eventId: selectedEventId,
        isPublished: evPublished,
      });
      showToast(`Saved prize distribution for ${evName}.`, 'success');
      setSelectedEventId('');
      setEvTotal('');
      setEvFirst('');
      setEvSecond('');
      setEvThird('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save event prize.',
        'error'
      );
    } finally {
      setSavingEventPrize(false);
    }
  };

  const eventPrizes = prizes.filter((p) => p.prizeId !== 'overall' && p.eventId);
  const eventMap = new Map(events.map((e) => [e.eventId, e.eventName]));

  return (
    <div className="space-y-8">
      {/* Overall ₹10,000 Prize Pool Card (Gold Accent) */}
      <form
        onSubmit={handleSaveOverall}
        className="rounded-2xl border border-[#D4AF37]/40 bg-zinc-950 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#f5d061]">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#f5d061]">
                Overall ₹50,000 Total Prize Pool
              </h2>
              <p className="text-xs text-zinc-400">
                Configure 1st, 2nd, and 3rd prize amounts. The combined sum must exactly
                equal ₹50,000.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPublished((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold ${
              isPublished
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-zinc-700 bg-zinc-900 text-zinc-400'
            }`}
          >
            {isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {isPublished ? 'Published on Homepage' : 'Hidden from Public'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
              Total Prize Pool (₹)
            </label>
            <input
              type="number"
              value={totalPool}
              onChange={(e) => setTotalPool(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#D4AF37]/30 bg-black px-3.5 py-2.5 text-sm font-bold text-[#f5d061] focus:border-[#f5d061] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              1st Prize (₹) *
            </label>
            <input
              type="number"
              min={1}
              placeholder="Enter amount"
              value={firstPrize}
              onChange={(e) => setFirstPrize(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              2nd Prize (₹) *
            </label>
            <input
              type="number"
              min={1}
              placeholder="Enter amount"
              value={secondPrize}
              onChange={(e) => setSecondPrize(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              3rd Prize (₹) *
            </label>
            <input
              type="number"
              min={1}
              placeholder="Enter amount"
              value={thirdPrize}
              onChange={(e) => setThirdPrize(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {/* Live Validation Banner */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-black p-4 text-xs">
          <div className="flex items-center gap-2">
            {overallValidation.valid && parsedTotal === 50000 ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300">
                  Distribution valid: ₹{currentSum.toLocaleString('en-IN')} / ₹50,000
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-amber-400" />
                <span className="text-amber-200">
                  Current sum: ₹{currentSum.toLocaleString('en-IN')} —{' '}
                  {parsedTotal !== 50000
                    ? 'Total pool must be ₹50,000'
                    : overallValidation.error}
                </span>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={savingOverall || !overallValidation.valid || parsedTotal !== 50000}
            className="rounded-full bg-gradient-to-r from-[#D4AF37] to-[#f5d061] px-6 py-2 text-xs font-bold text-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            {savingOverall ? 'Saving...' : 'Save & Publish Overall Prizes'}
          </button>
        </div>
      </form>

      {/* Event-Wise Prize Configuration */}
      <div className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
        <h3 className="font-display text-base font-semibold text-white">
          Event-Specific Prize Allocations (Optional)
        </h3>
        <p className="mt-1 text-xs text-zinc-400">
          Assign dedicated prize distributions to individual events if desired.
        </p>

        <form onSubmit={handleSaveEventPrize} className="mt-5 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
            >
              <option value="">Select event...</option>
              {events.map((ev) => (
                <option key={ev.eventId} value={ev.eventId}>
                  {ev.eventName}
                </option>
              ))}
            </select>
          </div>
          <input
            type="number"
            min={1}
            placeholder="Total (₹)"
            value={evTotal}
            onChange={(e) => setEvTotal(e.target.value)}
            className="rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
          />
          <input
            type="number"
            min={1}
            placeholder="1st (₹)"
            value={evFirst}
            onChange={(e) => setEvFirst(e.target.value)}
            className="rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
          />
          <input
            type="number"
            min={1}
            placeholder="2nd (₹)"
            value={evSecond}
            onChange={(e) => setEvSecond(e.target.value)}
            className="rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              placeholder="3rd (₹)"
              value={evThird}
              onChange={(e) => setEvThird(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
            />
            <button
              type="submit"
              disabled={savingEventPrize}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
          <label className="sm:col-span-6 inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={evPublished}
              onChange={(e) => setEvPublished(e.target.checked)}
            />
            Publish this event prize allocation immediately on the homepage
          </label>
        </form>

        {eventPrizes.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {eventPrizes.map((ep) => (
              <div
                key={ep.prizeId}
                className="flex items-start justify-between rounded-xl border border-[#D4AF37]/25 bg-black p-4 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">
                    {ep.eventId ? eventMap.get(ep.eventId) ?? ep.eventId : ep.title}
                  </div>
                  <div className="mt-1 text-[#f5d061]">
                    Total: {formatINR(ep.totalPrizePool)}
                  </div>
                  <div className="mt-2 text-zinc-400">
                    1st: {formatINR(ep.firstPrize)} • 2nd: {formatINR(ep.secondPrize)} •
                    3rd: {formatINR(ep.thirdPrize)}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      savePrize({ ...ep, isPublished: !ep.isPublished })
                    }
                    className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:text-white"
                    title={ep.isPublished ? 'Hide' : 'Publish'}
                  >
                    {ep.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePrize(ep.prizeId)}
                    className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:text-red-300"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
