import React from 'react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { fmt, fmtHours } from '../lib/utils';
import { startOfWeek, addDays, format } from 'date-fns';

export default function Payroll() {
  const { users, punches } = useStore();
  const { role } = useAuth();
  
  if (role !== 'admin') {
    return (
      <div className="py-12 px-6 text-center text-[#3d4a5c]">
        <div className="text-3xl mb-2.5 opacity-40">🔒</div>
        <div className="text-[14px] text-[#7d8ba0]">Admin only</div>
      </div>
    );
  }

  const offset = 0; // we won't build full week navigation to save size, just current week
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  
  const getDayMs = (userId: number, dIdx: number) => {
    const d = addDays(weekStart, dIdx);
    const dayStart = new Date(d); dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
    
    // shifts
    const ups = punches.filter(p => p.userId === userId).sort((a,b) => a.ts - b.ts);
    const shifts: any[] = [];
    let openIn: any = null;
    for (const p of ups) {
      if (p.type === 'in') openIn = p;
      else if (p.type === 'out' && openIn) {
        shifts.push({ inTs: openIn.ts, outTs: p.ts, dur: p.ts - openIn.ts });
        openIn = null;
      }
    }
    if (openIn) shifts.push({ inTs: openIn.ts, outTs: null, dur: Date.now() - openIn.ts });
    
    return shifts.filter(s => s.inTs >= dayStart.getTime() && s.inTs <= dayEnd.getTime())
                 .reduce((sum, s) => sum + (s.outTs ? s.dur : Math.min(s.dur, Date.now() - s.inTs)), 0);
  };

  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-1">
        <span className="font-['Syne'] text-[15px] font-bold">Current Week</span>
      </div>
      <div className="bg-[#0e1117] border border-[#1e2530] rounded-[14px] overflow-hidden">
        <div className="grid grid-cols-[160px_80px_80px_90px_100px_80px_80px_80px] gap-3 px-3.5 py-2.5 bg-[#141820] border-b border-[#1e2530] text-[10px] uppercase tracking-[0.1em] text-[#3d4a5c] font-semibold">
          <div>Employee</div>
          {DAYS.map(d => <div key={d}>{d}</div>)}
          <div>Total</div>
        </div>
        {users.map(u => {
          const days = DAYS.map((_, i) => getDayMs(u.id, i));
          const totalMs = days.reduce((a, b) => a + b, 0);
          return (
            <div key={u.id} className="grid grid-cols-[160px_80px_80px_90px_100px_80px_80px_80px] gap-3 px-3.5 py-3 border-b border-[#1e2530] items-center text-[13px] last:border-0 hover:bg-[#141820]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[#222834] flex items-center justify-center text-[9px] font-bold">{u.first[0]}{u.last[0]}</div>
                <div>
                  <div className="font-medium text-[#dde2ec]">{u.first} {u.last}</div>
                  <div className="text-[10px] text-[#7d8ba0]">{u.role}</div>
                </div>
              </div>
              {days.map((ms, i) => <div key={i} className={ms > 0 ? 'text-[#dde2ec]' : 'text-[#3d4a5c]'}>{ms > 0 ? fmtHours(ms) : '—'}</div>)}
              <div className={"font-['Syne'] text-[14px] font-bold " + (totalMs > 0 ? "text-[#c8783a]" : "text-[#3d4a5c]")}>{totalMs > 0 ? fmtHours(totalMs) : '—'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
