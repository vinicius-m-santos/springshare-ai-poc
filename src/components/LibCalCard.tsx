import { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { classNames } from '../lib/text';

const ROOMS = [
  { id: '3A', label: 'Room 3A', floor: 'Floor 3 · Quiet study', quiet: true },
  { id: '3B', label: 'Room 3B', floor: 'Floor 3 · Quiet study', quiet: true },
  { id: '4A', label: 'Room 4A', floor: 'Floor 4 · Quiet study', quiet: true },
  { id: '4C', label: 'Room 4C', floor: 'Floor 4 · Quiet study', quiet: true },
  { id: '2B', label: 'Room 2B', floor: 'Floor 2 · Collaboration', quiet: false },
];

const SLOTS = [
  { time: '09:00', label: '9:00 – 11:00 AM', available: true },
  { time: '11:00', label: '11:00 AM – 1:00 PM', available: true },
  { time: '13:00', label: '1:00 – 3:00 PM', available: false },
  { time: '15:00', label: '3:00 – 5:00 PM', available: true },
  { time: '17:00', label: '5:00 – 7:00 PM', available: true },
  { time: '19:00', label: '7:00 – 9:00 PM', available: true },
];

interface BookingConfirmation {
  room: string;
  slot: string;
  reference: string;
  dateLabel: string;
}

export default function LibCalCard() {
  const [room, setRoom] = useState('3A');
  const [slot, setSlot] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  const bookingDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date;
  }, []);

  const isoDate = useMemo(() => {
    const year = bookingDate.getFullYear();
    const month = String(bookingDate.getMonth() + 1).padStart(2, '0');
    const day = String(bookingDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [bookingDate]);

  const dateLabel = bookingDate.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const selectedRoom = ROOMS.find((item) => item.id === room) ?? ROOMS[0];
  const selectedSlot = SLOTS.find((item) => item.time === slot && item.available);

  const handleConfirm = () => {
    if (!selectedSlot) return;
    setConfirmation({
      room: `${selectedRoom.label} · ${selectedRoom.floor}`,
      slot: selectedSlot.label,
      reference: `LC-${isoDate.replace(/-/g, '')}-${selectedRoom.id}-${selectedSlot.time.replace(':', '')}`,
      dateLabel,
    });
  };

  const reset = () => {
    setConfirmation(null);
    setSlot(null);
  };

  return (
    <section className="animate-fade-up overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-card">
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-white px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-navy to-spring text-white shadow-sm">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-navy">LibCal study room quick-book</h2>
                <span className="rounded-full border border-sky-200 bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-sky-700">
                  Inline action card
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Routed from the booking intent in the patron question.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            <CalendarCheck2 className="h-3 w-3" />
            {dateLabel}
          </span>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
            <Clock className="h-3 w-3 text-spring" /> 2-hour maximum
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
            <CalendarDays className="h-3 w-3 text-spring" /> Book 24h in advance
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
            <ShieldCheck className="h-3 w-3 text-emerald-500" /> Quiet floors 3–4
          </span>
        </div>

        {confirmation ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-emerald-900">Study room reserved</p>
                <p className="mt-0.5 text-xs text-emerald-800/80">
                  A LibCal confirmation was sent to student@university.edu.
                </p>
                <div className="mt-3 grid gap-2 text-[11px] sm:grid-cols-2">
                  <div className="rounded-lg border border-emerald-200/70 bg-white/80 px-2.5 py-2">
                    <p className="font-bold uppercase tracking-wide text-emerald-700/70">Space</p>
                    <p className="mt-0.5 font-semibold text-emerald-900">{confirmation.room}</p>
                  </div>
                  <div className="rounded-lg border border-emerald-200/70 bg-white/80 px-2.5 py-2">
                    <p className="font-bold uppercase tracking-wide text-emerald-700/70">Time</p>
                    <p className="mt-0.5 font-semibold text-emerald-900">
                      {confirmation.dateLabel} · {confirmation.slot}
                    </p>
                  </div>
                </div>
                <p className="mt-2 font-mono text-[10px] text-emerald-700/80">
                  Confirmation {confirmation.reference}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-3 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              Book another room
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <label
                  htmlFor="libcal-room"
                  className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400"
                >
                  <MapPin className="h-3 w-3" />
                  Quiet study room
                </label>
                <select
                  id="libcal-room"
                  value={room}
                  onChange={(event) => {
                    setRoom(event.target.value);
                    setSlot(null);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-spring/60 focus:ring-2 focus:ring-spring/10"
                >
                  {ROOMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} — {item.floor}
                    </option>
                  ))}
                </select>
                <div className="mt-2 rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-2 text-[10.5px] leading-4 text-sky-800">
                  <span className="font-semibold">{selectedRoom.label}</span> is on{' '}
                  {selectedRoom.floor}. Maximum reservation length is 2 hours per person per day.
                </div>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  <Clock className="h-3 w-3" />
                  Available 2-hour blocks · {dateLabel}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SLOTS.map((item) => {
                    const selected = slot === item.time;
                    return (
                      <button
                        key={item.time}
                        type="button"
                        disabled={!item.available}
                        onClick={() => setSlot(item.time)}
                        className={classNames(
                          'rounded-lg border px-2 py-2 text-[10.5px] font-semibold transition',
                          !item.available
                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through'
                            : selected
                              ? 'border-spring bg-spring text-white shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-spring/40 hover:bg-sky-50/50 hover:text-spring',
                        )}
                      >
                        {item.label}
                        {!item.available && (
                          <span className="ml-1 text-[8px] uppercase tracking-wide">full</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {selectedSlot
                  ? `${selectedRoom.label} · ${selectedSlot.label} · ${dateLabel}`
                  : 'Select an available 2-hour block to continue'}
              </p>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!selectedSlot}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-navy to-spring px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                Confirm 2-hour reservation
              </button>
            </div>
          </>
        )}

        <p className="mt-3 text-[10px] text-slate-400">
          Client-side PoC simulation of the LibCal room reservation embed. No real booking is created.
        </p>
      </div>
    </section>
  );
}
