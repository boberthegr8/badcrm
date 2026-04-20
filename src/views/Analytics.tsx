import React from 'react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { fmt } from '../lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Analytics() {
  const { quotes } = useStore();
  const { role, currentUser } = useAuth();
  
  const viewQuotes = role === 'admin' ? quotes : quotes.filter(q => q.createdBy === currentUser.id || !q.createdBy);
  const won = viewQuotes.filter(q => q.status === 'accepted');
  const lost = viewQuotes.filter(q => q.status === 'rejected');
  const sent = viewQuotes.filter(q => q.status === 'sent');
  const draft = viewQuotes.filter(q => q.status === 'draft');
  const total = won.length + lost.length;
  const winRate = total ? Math.round((won.length / total) * 100) : 0;
  const wonVal = won.reduce((s,q) => s + Number(q.amount), 0);
  const lostVal = lost.reduce((s,q) => s + Number(q.amount), 0);
  const avgDeal = won.length ? Math.round(wonVal / won.length) : 0;

  const data = [
    { name: 'Won', value: won.length, color: '#3a9e6a' },
    { name: 'Lost', value: lost.length, color: '#b85050' },
    { name: 'Sent', value: sent.length, color: '#3d7fc1' },
    { name: 'Draft', value: draft.length, color: '#7d8ba0' },
  ].filter(x => x.value > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-3.5 mb-2">
        <div className="stat"><div className="stat-lbl">Win Rate</div><div className="stat-val text-[#3a9e6a]">{winRate}%</div><div className="stat-sub">{won.length} won of {total} decided</div><div className="stat-glow bg-[#3a9e6a]"></div></div>
        <div className="stat"><div className="stat-lbl">Won Value</div><div className="stat-val text-[#c8783a] text-[22px]">{fmt(wonVal)}</div><div className="stat-sub">{won.length} quotes accepted</div><div className="stat-glow bg-[#c8783a]"></div></div>
        <div className="stat"><div className="stat-lbl">Avg Deal Size</div><div className="stat-val text-[#3d7fc1] text-[22px]">{fmt(avgDeal)}</div><div className="stat-sub">Won quotes only</div><div className="stat-glow bg-[#3d7fc1]"></div></div>
        <div className="stat"><div className="stat-lbl">Lost Value</div><div className="stat-val text-[#b85050] text-[22px]">{fmt(lostVal)}</div><div className="stat-sub">{lost.length} quotes rejected</div><div className="stat-glow bg-[#b85050]"></div></div>
      </div>
      <div className="grid grid-cols-2 gap-3.5">
        <div className="card h-64">
          <div className="card-hd">Quote Pipeline Chart</div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {data.map((entry, index) => <Cell key={"cell-"+index} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#141820', border: '1px solid #323d50', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card h-64 overflow-y-auto">
          <div className="card-hd">Quote Pipeline Breakdown</div>
          <div className="flex flex-col gap-1.5 pt-1">
            {[
              { lbl: 'Draft', arr: draft, col: 'text-[#7d8ba0]', bg: 'bg-[rgba(125,139,160,0.1)]', fill: 'bg-[#7d8ba0]' },
              { lbl: 'Sent', arr: sent, col: 'text-[#3d7fc1]', bg: 'bg-[rgba(61,127,193,0.1)]', fill: 'bg-[#3d7fc1]' },
              { lbl: 'Won', arr: won, col: 'text-[#3a9e6a]', bg: 'bg-[rgba(58,158,106,0.1)]', fill: 'bg-[#3a9e6a]' },
              { lbl: 'Lost', arr: lost, col: 'text-[#b85050]', bg: 'bg-[rgba(184,80,80,0.1)]', fill: 'bg-[#b85050]' },
            ].map(({ lbl, arr, col, bg, fill }) => (
              <div key={lbl} className={"flex items-center gap-2.5 py-2 px-3 rounded-lg " + bg}>
                <div className={"text-[12px] font-semibold min-w-[40px] " + col}>{lbl}</div>
                <div className="flex-1 h-1.5 bg-[#1b2029] rounded-full overflow-hidden">
                  <div className={"h-full " + fill} style={{ width: (viewQuotes.length ? (arr.length / viewQuotes.length) * 100 : 0) + "%" }}></div>
                </div>
                <div className={"text-[12px] font-semibold w-4 text-right " + col}>{arr.length}</div>
                <div className="text-[11px] text-[#7d8ba0] min-w-[70px] text-right">{fmt(arr.reduce((s,q) => s + Number(q.amount), 0))}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
