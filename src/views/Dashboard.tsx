import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { fmt, ago, ini, gc } from '../lib/utils';
import { ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { contacts, quotes, deals, todos, deliveries, activity, users, punches } = useStore();
  const { currentUser, role } = useAuth();

  const td = new Date().toISOString().slice(0, 10);

  const totalQuoted = quotes.reduce((sum, q) => sum + Number(q.amount), 0);
  const pipelineValue = deals.reduce((sum, d) => sum + Number(d.value), 0);
  const sentQuotes = quotes.filter(q => q.status === 'sent').length;
  const openTodos = todos.filter(t => !t.done).length;

  const activePunches = users.filter(u => {
    const userPunches = punches.filter(p => p.userId === u.id).sort((a,b) => a.ts - b.ts);
    let lastIn = null;
    for (const p of userPunches) {
      if (p.type === 'in') lastIn = p;
      else if (p.type === 'out') lastIn = null;
    }
    return !!lastIn;
  });

  const todayDels = deliveries.filter(d => d.date === td).sort((a,b) => {
    const order:Record<string,number> = {'priority-1':0,'priority-2':1,'priority-3':2,'am':3,'pm':4};
    return (order[a.slot] ?? 5) - (order[b.slot] ?? 5);
  });

  const myQuotes = role === 'admin' ? quotes : quotes.filter(q => q.createdBy === currentUser.id || !q.createdBy);
  const won = myQuotes.filter(q => q.status === 'accepted').length;
  const lost = myQuotes.filter(q => q.status === 'rejected').length;
  const totalDecided = won + lost;
  const winRate = totalDecided ? Math.round((won / totalDecided) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-5 gap-3.5">
        <div className="stat"><div className="stat-lbl">Contacts</div><div className="stat-val">{contacts.length}</div><div className="stat-sub">Total in system</div><div className="stat-glow bg-[#c8783a]"></div></div>
        <div className="stat"><div className="stat-lbl">Open Quotes</div><div className="stat-val">{sentQuotes}</div><div className="stat-sub">Pending response</div><div className="stat-glow bg-[#3d7fc1]"></div></div>
        <div className="stat"><div className="stat-lbl">Total Quoted</div><div className="stat-val text-[22px]">{fmt(totalQuoted)}</div><div className="stat-sub">All quotes combined</div><div className="stat-glow bg-[#c8783a]"></div></div>
        <div className="stat"><div className="stat-lbl">Pipeline Value</div><div className="stat-val text-[22px]">{fmt(pipelineValue)}</div><div className="stat-sub">Active deals</div><div className="stat-glow bg-[#3a9e6a]"></div></div>
        <div className="stat"><div className="stat-lbl">Open Tasks</div><div className="stat-val">{openTodos}</div><div className="stat-sub">Need action</div><div className="stat-glow bg-[#7a5fbf]"></div></div>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        <div className="card">
          <div className="card-hd">Today's Deliveries <span className="card-link" onClick={() => navigate('/delivery')}>Board <ArrowRight className="inline w-3 h-3"/></span></div>
          <div className="flex gap-2 mb-2.5 flex-wrap">
            <span className="text-[12px] text-[#7d8ba0]">{todayDels.length} stop{todayDels.length !== 1 ? 's' : ''} scheduled</span>
            {activePunches.length > 0 ? (
              <span className="text-[12px] text-[#3a9e6a] font-semibold">● {activePunches.length} clocked in</span>
            ) : (
              <span className="text-[12px] text-[#3d4a5c]">Nobody clocked in</span>
            )}
          </div>
          {todayDels.length > 0 ? todayDels.slice(0, 6).map((d, i) => (
            <div key={d.id} className="flex items-center gap-2.5 py-2 border-b border-[#1e2530] last:border-0">
              <div className="font-['Syne'] text-[16px] font-bold text-[#3d4a5c] min-w-[20px]">{i + 1}</div>
              <div className="flex-1">
                <div className="text-[13px] font-medium text-[#dde2ec]">{d.customer}</div>
                <div className="text-[11px] text-[#7d8ba0]">{d.address || '—'}</div>
              </div>
              <div className="flex flex-col gap-[3px] items-end">
                <span className={"text-[9px] font-bold py-0.5 px-2 rounded-full uppercase " + (d.slot.startsWith('priority') ? 'bg-[#b85050]/10 text-[#b85050]' : 'bg-[#3d7fc1]/10 text-[#3d7fc1]')}>
                  {d.slot.startsWith('priority') ? d.slot.replace('priority-','') + 'ST' : d.slot.toUpperCase()}
                </span>
                <span className={"badge badge-" + d.status + " text-[9px]"}>{d.status === 'onroute' ? 'On Route' : d.status}</span>
              </div>
            </div>
          )) : <div className="py-4 text-center text-[#3d4a5c] text-[12px]">No deliveries today</div>}
        </div>
        
        <div className="card">
          <div className="card-hd">Recent Quotes <span className="card-link" onClick={() => navigate('/quotes')}>View all</span></div>
          {quotes.slice(0, 4).map(q => (
            <div key={q.id} className="flex items-center gap-2.5 py-2 border-b border-[#1e2530] last:border-0">
              <div className="flex-1">
                <div className="text-[13px] font-medium text-[#dde2ec]">{q.client}</div>
                <div className="text-[11px] text-[#3d4a5c] truncate">{q.desc}</div>
              </div>
              <div className="text-right">
                <div className="text-[13px] font-semibold text-[#c8783a]">{fmt(q.amount)}</div>
                <span className={"badge badge-" + q.status + " mt-1"}>{q.status}</span>
              </div>
            </div>
          ))}
          {!quotes.length && <div className="py-4 text-center text-[#3d4a5c] text-[12px]">No quotes yet</div>}
        </div>

        <div className="card">
          <div className="card-hd">Activity Feed</div>
          {activity.slice(0, 7).map((a, i) => (
            <div key={i} className="flex gap-2.5 py-2 border-b border-[#1e2530] last:border-0">
              <div className="w-[7px] h-[7px] rounded-full bg-[#c8783a] mt-1.5 shrink-0"></div>
              <div>
                <div className="text-[12px] text-[#7d8ba0] leading-snug">{a.txt}</div>
                <div className="text-[10px] text-[#3d4a5c] mt-0.5">{ago(a.ts)}</div>
              </div>
            </div>
          ))}
          {!activity.length && <div className="py-4 text-center text-[#3d4a5c] text-[12px]">No activity</div>}
        </div>
      </div>

      <div className={"grid gap-3.5 " + (role === 'admin' ? 'grid-cols-3' : 'grid-cols-2')}>
        <div className="card">
          <div className="card-hd">Win / Loss Rate</div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-['Syne'] text-4xl font-bold text-[#3a9e6a] tracking-[-0.03em]">{winRate}%</span>
            <span className="text-xs text-[#7d8ba0]">win rate · {totalDecided} decided</span>
          </div>
          
          <div className="mb-2.5">
            <div className="flex justify-between text-xs text-[#7d8ba0] mb-1">
              <span>Won ({won})</span>
              <span>{fmt(myQuotes.filter(q=>q.status==='accepted').reduce((s,q)=>s+Number(q.amount),0))}</span>
            </div>
            <div className="h-2 bg-[#1b2029] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#3a9e6a] to-[#2d7a55]" style={{ width: (totalDecided ? winRate : 0) + "%" }}></div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-xs text-[#7d8ba0] mb-1">
              <span>Lost ({lost})</span>
              <span>{fmt(myQuotes.filter(q=>q.status==='rejected').reduce((s,q)=>s+Number(q.amount),0))}</span>
            </div>
            <div className="h-2 bg-[#1b2029] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#b85050] to-[#8a3535]" style={{ width: (totalDecided ? (100-winRate) : 0) + "%" }}></div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-hd">Quote Breakdown</div>
          {['draft','sent','accepted','rejected'].map(s => {
            const sq = myQuotes.filter(q => q.status === s);
            return (
              <div key={s} className="flex justify-between py-1.5 border-b border-[#1e2530] text-[13px] last:border-0">
                <div className="flex items-center gap-2"><span className={"badge badge-" + s}>{s}</span></div>
                <div className="text-right">
                  <span className="font-semibold text-[#dde2ec]">{sq.length}</span>
                  <span className="text-[#3d4a5c] text-[11px] ml-2">{fmt(sq.reduce((a,q)=>a+Number(q.amount),0))}</span>
                </div>
              </div>
            );
          })}
        </div>

        {role === 'admin' && (
          <div className="card">
            <div className="card-hd">Top Clients by Value</div>
            {contacts.map(c => ({
              c, total: quotes.filter(q => q.contactId === c.id && q.status === 'accepted').reduce((s,q) => s+Number(q.amount), 0)
            })).filter(x => x.total > 0).sort((a,b) => b.total - a.total).slice(0, 5).map(({c, total}) => (
              <div key={c.id} className="flex justify-between items-center py-1.5 border-b border-[#1e2530] last:border-0">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md text-[9px] flex items-center justify-center font-bold text-white" style={{ background: gc(c.first+c.last) }}>{ini(c.first+' '+c.last)}</div>
                  <span className="text-[13px] text-[#dde2ec]">{c.first} {c.last}</span>
                </div>
                <span className="font-['Syne'] text-[14px] font-bold text-[#c8783a]">{fmt(total)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
