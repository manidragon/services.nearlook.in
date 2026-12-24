'use client';

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import {
  RentalAvailabilitySlice,
  getRentalDayAvailability,
  getRentalRemainingForRange
} from '@/lib/types';

interface RentalAvailabilityCalendarProps {
  reservations: RentalAvailabilitySlice[];
  totalStock: number;
  pickupDate: string;
  returnDate: string;
  pickupTime?: string;
  returnTime?: string;
  defaultDurationDays?: number;
  requestedQuantity?: number;
  excludeReservationId?: string;
  disablePastDates?: boolean;
  onSelectPickupDate: (dateStr: string, suggestedReturnDate?: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function RentalAvailabilityCalendar({
  reservations,
  totalStock,
  pickupDate,
  returnDate,
  pickupTime,
  returnTime,
  defaultDurationDays = 1,
  requestedQuantity = 1,
  excludeReservationId,
  disablePastDates = false,
  onSelectPickupDate
}: RentalAvailabilityCalendarProps) {
  const safeTotal = Math.max(1, Number(totalStock) || 1);
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [viewCursor, setViewCursor] = useState<{ year: number; month: number }>(() => {
    const base = pickupDate && /^\d{4}-\d{2}-\d{2}$/.test(pickupDate)
      ? new Date(`${pickupDate}T00:00:00`)
      : new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const filteredReservations = useMemo(
    () => reservations.filter((r: any) => !excludeReservationId || r.id !== excludeReservationId),
    [reservations, excludeReservationId]
  );

  const monthLabel = useMemo(
    () => new Date(viewCursor.year, viewCursor.month, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    [viewCursor]
  );

  const firstDayOfWeek = useMemo(
    () => new Date(viewCursor.year, viewCursor.month, 1).getDay(),
    [viewCursor]
  );

  const daysInMonth = useMemo(
    () => new Date(viewCursor.year, viewCursor.month + 1, 0).getDate(),
    [viewCursor]
  );

  const rangeCheck = useMemo(
    () =>
      getRentalRemainingForRange(
        filteredReservations,
        safeTotal,
        pickupDate,
        returnDate,
        pickupTime,
        returnTime
      ),
    [filteredReservations, safeTotal, pickupDate, returnDate, pickupTime, returnTime]
  );

  const isInsufficient = requestedQuantity > rangeCheck.remainingQty;

  const shiftMonth = (delta: number) => {
    setViewCursor(prev => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="w-6 h-6 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            title="Previous month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-black text-slate-900 min-w-[74px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="w-6 h-6 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            title="Next month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
          {safeTotal} {safeTotal === 1 ? 'pc' : 'pcs'} total
        </span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Available
        </span>
        {safeTotal > 1 && (
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Partial / Pending
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          Booked (0 left)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-purple-600" />
          Selected
        </span>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map(wd => (
          <div key={wd} className="text-[9px] font-bold text-slate-400 uppercase pb-0.5">
            {wd}
          </div>
        ))}

        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const dNum = idx + 1;
          const dStr = `${viewCursor.year}-${String(viewCursor.month + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
          const info = getRentalDayAvailability(filteredReservations, safeTotal, dStr);
          const isPast = disablePastDates && dStr < todayStr;
          const isFull = info.remainingQty === 0;
          const isPartial = info.remainingQty > 0 && (info.bookedQty > 0 || info.pendingQty > 0);
          const inSelected = Boolean(pickupDate && returnDate && dStr >= pickupDate && dStr <= returnDate);
          const disabled = isFull || isPast;

          let cls = 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100 cursor-pointer';
          if (isPast) {
            cls = 'bg-slate-100 text-slate-300 border-slate-100 cursor-not-allowed';
          } else if (isFull) {
            cls = 'bg-rose-100 text-rose-700 border-rose-200 cursor-not-allowed line-through';
          } else if (inSelected) {
            cls = 'bg-purple-600 text-white border-purple-700 shadow-xs cursor-pointer';
          } else if (isPartial) {
            cls = 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 cursor-pointer';
          }

          const titleText = isPast
            ? `${dStr} (past)`
            : isFull
              ? `${dStr} — Booked (0/${safeTotal} left)`
              : `${dStr} — ${info.remainingQty}/${safeTotal} left${info.pendingQty > 0 ? ` (${info.pendingQty} pending req.)` : ''}`;

          return (
            <button
              key={dStr}
              type="button"
              disabled={disabled}
              title={titleText}
              onClick={() => {
                const nextRet = new Date(`${dStr}T00:00:00`);
                nextRet.setDate(nextRet.getDate() + Math.max(0, defaultDurationDays));
                const retStr = `${nextRet.getFullYear()}-${String(nextRet.getMonth() + 1).padStart(2, '0')}-${String(nextRet.getDate()).padStart(2, '0')}`;
                onSelectPickupDate(dStr, retStr);
              }}
              className={`h-[40px] rounded-lg border py-0.5 px-0.5 flex flex-col items-center justify-center leading-tight transition overflow-hidden ${cls}`}
            >
              <span className="text-[10px] font-black">{dNum}</span>
              {!isPast && (
                <span className={`text-[8px] font-bold ${inSelected ? 'text-purple-100' : isFull ? 'text-rose-600' : isPartial ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {isFull ? 'Full' : safeTotal > 1 ? `${info.remainingQty} left` : 'Free'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Live Selected Range Stock Banner */}
      {pickupDate && returnDate && (
        <div
          className={`p-2 rounded-xl border text-[11px] flex items-start gap-1.5 ${
            isInsufficient
              ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
              : rangeCheck.pendingQty > 0
                ? 'bg-amber-50 border-amber-200 text-amber-900 font-semibold'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
          }`}
        >
          {isInsufficient && <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
          <span className="leading-snug">
            {isInsufficient
              ? rangeCheck.remainingQty === 0
                ? `Unavailable on ${pickupDate} → ${returnDate} (0 of ${safeTotal} left). Please choose green dates.`
                : `Only ${rangeCheck.remainingQty} of ${safeTotal} left on ${pickupDate} → ${returnDate}. Reduce quantity to ${rangeCheck.remainingQty} or pick other dates.`
              : `${rangeCheck.remainingQty} of ${safeTotal} available on ${pickupDate} → ${returnDate}${
                  rangeCheck.pendingQty > 0 ? ` • ${rangeCheck.pendingQty} awaiting provider approval` : ''
                }.`}
          </span>
        </div>
      )}
    </div>
  );
}
