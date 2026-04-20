import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { startOfWeek, addDays, format, isToday } from 'date-fns';
import type { Delivery } from '../types';

const order: Record<string, number> = { 'priority-1': 0, 'priority-2': 1, 'priority-3': 2, am: 3, pm: 4 };
const ordinal = (slot: string) => {
  const n = slot.replace('priority-', '');
  return n === '1' ? '1st' : n === '2' ? '2nd' : n === '3' ? '3rd' : `${n}th`;
};
const blank = { customer: '', address: '', date: '', slot: 'am', driver: '', hardware: '', call: '', comments: '', status: 'scheduled' as const };

export default function DeliveryBoard() {
  const { deliveries, addDelivery, updateDelivery, users } = useStore();
  const { role, currentUser } = useAuth();
  const [view, setView] = useState<'week' | 'day'>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [dayOffset, setDayOffset] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const [form, setForm] = useState(blank);

  const drivers = users.filter((u) => u.role === 'driver').map((u) => `${u.first} ${u.last}`);
  const getWeekStart = (offset: number) => addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), offset * 7);
  const getDayDate = (wOffset: number, dOffset: number) => addDays(getWeekStart(wOffset), dOffset);
  const currentDisplayDate = view === 'week' ? getWeekStart(weekOffset) : getDayDate(weekOffset, dayOffset);
  const label = view === 'week' ? `${format(currentDisplayDate, 'MMM d')} - ${format(addDays(currentDisplayDate, 5), 'MMM d, yyyy')}` : format(currentDisplayDate, 'EEE, MMM d, yyyy');

  const filterDel = (list: Delivery[]) => role === 'driver' ? list.filter((d) => d.driver === `${currentUser.first} ${currentUser.last}`) : list;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer.trim() || !form.date) return;
    addDelivery({ ...form, customer: form.customer.trim(), address: form.address.trim(), comments: form.comments.trim() });
    setForm(blank);
    setSearchParams({});
  };

  const renderCard = (d: Delivery) => {
    const isPriority = d.slot.startsWith('priority');
    return (
      <div key={d.id} className={"bg-[#141820] border border-[#1e2530] rounded-lg py-2 px-2.5 mb-1 transition-all hover:border-[#323d50] " + (d.status === 'delivered' ? "opacity-55" : "")}>
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <div className="text-[12px] font-semibold text-[#dde2ec] mb-0.5 leading-snug">{d.customer}</div>
            {d.address && <div className="text-[10px] text-[#7d8ba0] mb-1 leading-snug">{d.address}</div>}
          </div>
          {isPriority && <div className="text-[9px] font-bold text-[#b8862a]">{ordinal(d.slot)}</div>}
        </div>
        <div className="flex gap-1 flex-wrap items-center">
          {d.driver && <span className="text-[9px] py-[1px] px-1.5 rounded font-semibold bg-[rgba(122,95,191,0.1)] text-[#7a5fbf]">{d.driver}</span>}
          <span className={"text-[9px] font-bold py-[1px] px-1.5 rounded-full ml-auto " + (d.status === 'scheduled' ? "bg-[#1b2029] text-[#3d4a5c]" : d.status === 'onroute' ? "bg-[rgba(200,120,58,0.08)] text-[#c8783a]" : d.status === 'delivered' ? "bg-[rgba(58,158,106,0.1)] text-[#3a9e6a]" : "bg-[rgba(184,80,80,0.1)] text-[#b85050]")}>{d.status === 'onroute' ? 'On Route' : d.status}</span>
        </div>
        {role !== 'driver' && (
          <div className="mt-2 flex gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => updateDelivery(d.id, { status: 'scheduled' })}>Scheduled</button>
            <button className="btn btn-blue btn-sm" onClick={() => updateDelivery(d.id, { status: 'onroute' })}>On Route</button>
            <button className="btn btn-green btn-sm" onClick={() => updateDelivery(d.id, { status: 'delivered' })}>Delivered</button>
          </div>
        )}
      </div>
    );
  };

  const dayDeliveries = useMemo(() => {
    const dateStr = format(currentDisplayDate, 'yyyy-MM-dd');
    return filterDel(deliveries.filter((d) => d.date === dateStr)).sort((a, b) => (order[a.slot] ?? 99) - (order[b.slot] ?? 99));
  }, [deliveries, currentDisplayDate, role, currentUser]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        <div className="flex bg-[#141820] border border-[#28303f] rounded-lg overflow-hidden">
          <button className={"py-1.5 px-4 text-[12px] font-semibold " + (view === 'week' ? "bg-[#c8783a] text-white" : "bg-transparent text-[#7d8ba0]")} onClick={() => setView('week')}>Week</button>
          <button className={"py-1.5 px-4 text-[12px] font-semibold " + (view === 'day' ? "bg-[#c8783a] text-white" : "bg-transparent text-[#7d8ba0]")} onClick={() => setView('day')}>Day</button>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-7 h-7 rounded-md border border-[#28303f] bg-[#141820] text-[#7d8ba0]" onClick={() => view === 'week' ? setWeekOffset((w) => w - 1) : setDayOffset((d) => d - 1)}>‹</button>
          <div className="font-title text-[14px] font-bold min-w-[220px] text-center">{label}</div>
          <button className="w-7 h-7 rounded-md border border-[#28303f] bg-[#141820] text-[#7d8ba0]" onClick={() => view === 'week' ? setWeekOffset((w) => w + 1) : setDayOffset((d) => d + 1)}>›</button>
        </div>
        {role !== 'driver' && <button className="btn btn-primary ml-auto" onClick={() => setSearchParams({ new: '1' })}>+ Schedule Delivery</button>}
      </div>

      {searchParams.get('new') === '1' && role !== 'driver' && (
        <form onSubmit={submit} className="card">
          <div className="card-hd">Schedule Delivery</div>
          <div className="grid grid-cols-3 gap-3">
            <input className="f-inp" placeholder="Customer" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} />
            <input className="f-inp" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <input className="f-inp" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <select className="f-inp" value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
              <option value="priority-1">Priority 1</option>
              <option value="priority-2">Priority 2</option>
              <option value="priority-3">Priority 3</option>
              <option value="am">AM</option>
              <option value="pm">PM</option>
            </select>
            <select className="f-inp" value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })}>
              <option value="">Select driver</option>
              {drivers.map((driver) => <option key={driver} value={driver}>{driver}</option>)}
            </select>
            <select className="f-inp" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
              <option value="scheduled">Scheduled</option>
              <option value="onroute">On Route</option>
              <option value="delivered">Delivered</option>
              <option value="issue">Issue</option>
            </select>
            <input className="f-inp" placeholder="Hardware note" value={form.hardware} onChange={(e) => setForm({ ...form, hardware: e.target.value })} />
            <input className="f-inp" placeholder="Call ahead" value={form.call} onChange={(e) => setForm({ ...form, call: e.target.value })} />
            <input className="f-inp" placeholder="Comments" value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit">Save Delivery</button>
            <button className="btn btn-ghost" type="button" onClick={() => setSearchParams({})}>Cancel</button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-1">
        {view === 'week' ? (
          <div className="grid grid-cols-6 gap-2.5 min-w-0 h-full">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName, i) => {
              const d = getDayDate(weekOffset, i);
              const dateStr = format(d, 'yyyy-MM-dd');
              const isTd = isToday(d);
              const dayDels = filterDel(deliveries.filter((del) => del.date === dateStr)).sort((a, b) => (order[a.slot] ?? 99) - (order[b.slot] ?? 99));
              return (
                <div key={i} className="bg-[#0e1117] border border-[#1e2530] rounded-[14px] flex flex-col overflow-hidden max-h-full">
                  <div className={"p-2.5 px-3 border-b border-[#1e2530] shrink-0 " + (isTd ? "bg-[rgba(200,120,58,0.08)]" : "bg-[#141820]")}>
                    <div className={"font-title text-[13px] font-bold tracking-[-0.01em] " + (isTd ? "text-[#c8783a]" : "text-[#dde2ec]")}>{dayName}</div>
                    <div className="text-[10px] text-[#3d4a5c] mt-px">{format(d, 'MMM d')}</div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-1.5">
                    {dayDels.map(renderCard)}
                    {!dayDels.length && <div className="text-center text-[11px] text-[#3d4a5c] py-6">No stops</div>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-[1fr_340px] gap-4 h-full">
            <div className="card overflow-y-auto">
              <div className="card-hd">Day View</div>
              {dayDeliveries.length ? dayDeliveries.map(renderCard) : <div className="text-sm text-[var(--text2)]">No deliveries on this day.</div>}
            </div>
            <div className="card">
              <div className="card-hd">Day Summary</div>
              {['priority-1', 'priority-2', 'priority-3', 'am', 'pm'].map((slot) => {
                const count = dayDeliveries.filter((d) => d.slot === slot).length;
                return (
                  <div key={slot} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                    <span className="text-[var(--text2)]">{slot.startsWith('priority') ? ordinal(slot) : slot.toUpperCase()}</span>
                    <span>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
