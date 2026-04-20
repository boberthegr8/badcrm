import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { fmtTime, fmtDateShort, fmtHours } from '../lib/utils';
import { useAuth } from '../lib/auth';

type Shift = { inTs: number; outTs: number | null; dur: number; user?: { first: string; last: string } };

export default function PunchClock() {
  const { punches, setPunches, users, logActivity } = useStore();
  const { currentUser, role } = useAuth();
  const [now, setNow] = useState(new Date());
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    const int = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(int);
  }, []);

  useEffect(() => {
    if (copyState === 'idle') return;
    const t = setTimeout(() => setCopyState('idle'), 1800);
    return () => clearTimeout(t);
  }, [copyState]);

  const getActivePunch = (userId: number) => {
    const userPunches = punches.filter((p) => p.userId === userId).sort((a, b) => a.ts - b.ts);
    let active = null;
    for (const p of userPunches) {
      if (p.type === 'in') active = p;
      else if (p.type === 'out') active = null;
    }
    return active;
  };

  const isPunchedIn = (userId: number) => !!getActivePunch(userId);

  const doPunch = () => {
    const type = isPunchedIn(currentUser.id) ? 'out' : 'in';
    setPunches([...punches, { id: Date.now(), userId: currentUser.id, type, ts: Date.now() }]);
    logActivity(currentUser.first + ' ' + currentUser.last + ' punched ' + type);
  };

  const buildShifts = (userId: number): Shift[] => {
    const ups = punches.filter((p) => p.userId === userId).sort((a, b) => a.ts - b.ts);
    const shifts: Shift[] = [];
    let openIn: { ts: number } | null = null;
    for (const p of ups) {
      if (p.type === 'in') openIn = p;
      else if (p.type === 'out' && openIn) {
        shifts.push({ inTs: openIn.ts, outTs: p.ts, dur: p.ts - openIn.ts });
        openIn = null;
      }
    }
    if (openIn) shifts.push({ inTs: openIn.ts, outTs: null, dur: Date.now() - openIn.ts });
    return shifts;
  };

  const todayTotalMs = (userId: number) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return buildShifts(userId).filter((s) => s.inTs >= start.getTime()).reduce((sum, s) => sum + s.dur, 0);
  };

  const weekTotalMs = (userId: number) => {
    const mon = new Date();
    const day = mon.getDay();
    mon.setDate(mon.getDate() - (day === 0 ? 6 : day - 1));
    mon.setHours(0, 0, 0, 0);
    return buildShifts(userId).filter((s) => s.inTs >= mon.getTime()).reduce((sum, s) => sum + s.dur, 0);
  };

  const activePunch = getActivePunch(currentUser.id);
  const punchedIn = !!activePunch;
  const canSeeAll = role === 'admin' || role === 'foreman';
  const viewUsers = canSeeAll ? users : [currentUser];

  const recentShifts = useMemo(() => {
    const shifts: Shift[] = [];
    viewUsers.forEach((vu) => {
      buildShifts(vu.id)
        .slice(-20)
        .forEach((s) => shifts.push({ ...s, user: vu }));
    });
    return shifts.sort((a, b) => b.inTs - a.inTs);
  }, [punches, users, role, currentUser.id]);

  const summaryText = useMemo(() => {
    const header = canSeeAll ? 'Forge 2 Team Timesheet Summary' : `${currentUser.first} ${currentUser.last} Timesheet Summary`;
    const rows = recentShifts.slice(0, 30).map((s) => {
      const who = canSeeAll && s.user ? `${s.user.first} ${s.user.last} | ` : '';
      const out = s.outTs ? fmtTime(s.outTs) : 'Active';
      return `${who}${fmtDateShort(s.inTs)} | ${fmtTime(s.inTs)} | ${out} | ${fmtHours(s.dur)}`;
    });
    return [header, ...rows].join('\n');
  }, [recentShifts, canSeeAll, currentUser.first, currentUser.last]);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center justify-center py-10 px-5 bg-[#0e1117] border border-[#1e2530] rounded-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(200,120,58,0.06),transparent_70%)]"></div>
        <div className="font-['Syne'] text-[48px] font-bold text-[#dde2ec] tracking-[-0.04em] leading-none mb-1 z-10">
          {now.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
        </div>
        <div className="text-[13px] text-[#3d4a5c] mb-7 z-10">
          {now.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>

        <button
          onClick={doPunch}
          className={
            'w-40 h-40 rounded-full border-none cursor-pointer font-[\'Syne\'] text-[20px] font-bold tracking-[-0.01em] transition-all relative flex flex-col items-center justify-center gap-1 z-10 ' +
            (punchedIn
              ? 'bg-gradient-to-br from-[#b85050] to-[#8a3535] text-white shadow-[0_0_0_8px_rgba(184,80,80,0.12),0_8px_32px_rgba(184,80,80,0.3)] hover:scale-[1.04]'
              : 'bg-gradient-to-br from-[#3a9e6a] to-[#2d7a55] text-white shadow-[0_0_0_8px_rgba(58,158,106,0.12),0_8px_32px_rgba(58,158,106,0.3)] hover:scale-[1.04]')
          }
        >
          <span>{punchedIn ? 'PUNCH OUT' : 'PUNCH IN'}</span>
          <span className="text-[11px] font-normal opacity-80">{punchedIn ? 'End shift' : 'Start shift'}</span>
        </button>

        <div className="mt-5 text-[13px] text-[#7d8ba0] min-h-[20px] text-center z-10">
          {punchedIn && activePunch ? (
            <>
              <span className="text-[#3a9e6a] font-semibold">● Clocked in</span> since {fmtTime(activePunch.ts)} &nbsp;·&nbsp;
              <span className="text-[#c8783a] font-semibold">{fmtHours(Date.now() - activePunch.ts)}</span>
            </>
          ) : (
            'Not clocked in'
          )}
        </div>
      </div>

      <div className={'grid gap-3.5 ' + (canSeeAll ? 'grid-cols-4' : 'grid-cols-2')}>
        <div className="stat"><div className="stat-lbl">Today</div><div className="stat-val text-[22px] text-[#c8783a]">{fmtHours(todayTotalMs(currentUser.id))}</div><div className="stat-sub">{currentUser.first}'s hours</div><div className="stat-glow bg-[#c8783a]"></div></div>
        <div className="stat"><div className="stat-lbl">This Week</div><div className="stat-val text-[22px] text-[#3d7fc1]">{fmtHours(weekTotalMs(currentUser.id))}</div><div className="stat-sub">{currentUser.first}'s total</div><div className="stat-glow bg-[#3d7fc1]"></div></div>
        {canSeeAll && (
          <>
            <div className="stat"><div className="stat-lbl">Clocked In Now</div><div className="stat-val text-[22px] text-[#3a9e6a]">{users.filter((u) => isPunchedIn(u.id)).length}</div><div className="stat-sub">Active right now</div><div className="stat-glow bg-[#3a9e6a]"></div></div>
            <div className="stat"><div className="stat-lbl">Team This Week</div><div className="stat-val text-[22px] text-[#7a5fbf]">{fmtHours(users.reduce((s, u) => s + weekTotalMs(u.id), 0))}</div><div className="stat-sub">Combined hours</div><div className="stat-glow bg-[#7a5fbf]"></div></div>
          </>
        )}
      </div>

      <div className="bg-[#0e1117] border border-[#1e2530] rounded-xl overflow-hidden mt-1">
        <div className="py-2.5 px-3.5 border-b border-[#1e2530] flex items-center justify-between gap-3">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#3d4a5c] font-semibold">{canSeeAll ? 'Team Timesheet' : 'My Timesheet'}</span>
          <button className="btn-ghost btn-sm" onClick={copySummary}>{copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Clipboard Failed' : 'Copy Summary'}</button>
        </div>
        <div className={'grid gap-3 py-2 px-3.5 bg-[#141820] border-b border-[#1e2530] text-[10px] uppercase tracking-[0.1em] text-[#3d4a5c] font-semibold ' + (canSeeAll ? 'grid-cols-[140px_120px_90px_90px_80px]' : 'grid-cols-[120px_90px_90px_80px]')}>
          {canSeeAll && <div>Employee</div>}
          <div>Date</div><div>In</div><div>Out</div><div>Duration</div>
        </div>
        <div>
          {recentShifts.length > 0 ? (
            recentShifts.slice(0, 30).map((s, i) => (
              <div key={i} className={'grid gap-3 py-2 px-3.5 border-b border-[#1e2530] last:border-0 items-center text-[13px] ' + (canSeeAll ? 'grid-cols-[140px_120px_90px_90px_80px]' : 'grid-cols-[120px_90px_90px_80px]')}>
                {canSeeAll && (
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[#dde2ec] truncate">{s.user?.first} {s.user?.last}</span>
                  </div>
                )}
                <div className="text-[#7d8ba0]">{fmtDateShort(s.inTs)}</div>
                <div><span className="inline-block py-0.5 px-2 rounded-full text-[10px] font-bold uppercase bg-[rgba(58,158,106,0.1)] text-[#3a9e6a]">{fmtTime(s.inTs)}</span></div>
                <div>{s.outTs ? <span className="inline-block py-0.5 px-2 rounded-full text-[10px] font-bold uppercase bg-[rgba(184,80,80,0.1)] text-[#b85050]">{fmtTime(s.outTs)}</span> : <span className="inline-block py-0.5 px-2 rounded-full text-[10px] font-bold uppercase bg-[rgba(200,120,58,0.08)] text-[#c8783a]">Active</span>}</div>
                <div className={'font-semibold ' + (s.outTs ? 'text-[#dde2ec]' : 'text-[#c8783a]')}>{fmtHours(s.dur)}</div>
              </div>
            ))
          ) : (
            <div className="py-10 text-center">
              <div className="text-3xl mb-2 opacity-40">🕐</div>
              <div className="text-[14px] text-[#7d8ba0] mb-1">No punches yet</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
