import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { fmt } from '../lib/utils';

export default function DealDetail() {
  const { id } = useParams<{ id: string }>();
  const { deals, addDealStep, addDealTask, toggleDealTask, setDealTruss, updateDealStage } = useStore();
  const deal = deals.find((d) => d.id === Number(id));

  const [step, setStep] = useState('');
  const [task, setTask] = useState('');
  const [trussDate, setTrussDate] = useState(deal?.truss?.date || '');
  const [trussNotes, setTrussNotes] = useState(deal?.truss?.notes || '');

  if (!deal) return <div className="card">Deal not found</div>;

  return (
    <div className="grid grid-cols-[1fr_340px] gap-4 h-[calc(100vh-120px)]">
      <div className="flex flex-col gap-3.5 overflow-y-auto pr-1">
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-title text-[24px] font-bold tracking-[-0.02em] text-[#dde2ec] mb-0.5">{deal.client}</div>
              <div className="text-[14px] text-[#7d8ba0] mb-3">{deal.company} · Since {deal.date}</div>
              <div className="flex gap-2.5 items-center">
                <select className="f-inp max-w-[220px]" value={deal.stage} onChange={(e) => updateDealStage(deal.id, e.target.value)}>
                  {['Quoting', 'Site Visit', 'Engineering', 'Permit', 'Framing', 'Truss Install', 'Complete'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-right">
              <div className="font-title text-[32px] font-bold text-[#c8783a] tracking-[-0.03em]">{fmt(deal.value)}</div>
              <div className="text-[11px] text-[#3d4a5c] mt-0.5">Contract value</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-hd">Next Steps</div>
          <div className="flex gap-2">
            <input className="f-inp" placeholder="Add next step" value={step} onChange={(e) => setStep(e.target.value)} />
            <button className="btn btn-primary" onClick={() => { if (!step.trim()) return; addDealStep(deal.id, step.trim()); setStep(''); }}>Add Step</button>
          </div>
          {deal.steps.length ? deal.steps.map((s, i) => (
            <div key={i} className="flex gap-2.5 py-2 border-b border-[#1e2530] last:border-0 items-start">
              <div className="w-5 h-5 rounded bg-[rgba(200,120,58,0.08)] text-[#c8783a] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</div>
              <div className="text-[13px] text-[#dde2ec] leading-snug flex-1">{s}</div>
            </div>
          )) : <div className="text-[13px] text-[#3d4a5c] py-2">No next steps defined.</div>}
        </div>

        <div className="card">
          <div className="card-hd">Deal Tasks</div>
          <div className="flex gap-2">
            <input className="f-inp" placeholder="Add task" value={task} onChange={(e) => setTask(e.target.value)} />
            <button className="btn btn-primary" onClick={() => { if (!task.trim()) return; addDealTask(deal.id, task.trim()); setTask(''); }}>Add Task</button>
          </div>
          {deal.todos.length ? deal.todos.map((t) => (
            <div key={t.id} className="flex items-center gap-2.5 py-2 border-b border-[#1e2530] last:border-0">
              <button className={"w-4 h-4 rounded border-2 cursor-pointer " + (t.done ? "bg-[#3a9e6a] border-[#3a9e6a]" : "border-[#323d50]")} onClick={() => toggleDealTask(deal.id, t.id)} />
              <div className={"text-[13px] flex-1 " + (t.done ? "line-through text-[#3d4a5c]" : "text-[#dde2ec]")}>{t.text}</div>
            </div>
          )) : <div className="text-[13px] text-[#3d4a5c] py-2">No tasks yet.</div>}
        </div>
      </div>

      <div className="flex flex-col gap-3.5 overflow-y-auto pl-1">
        <div className="card">
          <div className="card-hd">Truss Date</div>
          <input className="f-inp" type="date" value={trussDate} onChange={(e) => setTrussDate(e.target.value)} />
          <textarea className="f-inp f-textarea" placeholder="Notes" value={trussNotes} onChange={(e) => setTrussNotes(e.target.value)} />
          <button className="btn btn-primary" onClick={() => setDealTruss(deal.id, trussDate, trussNotes)}>Save Truss Date</button>
          {deal.truss && (
            <div className="flex items-center gap-3 bg-[rgba(184,134,42,0.1)] border border-[rgba(184,134,42,0.25)] rounded-lg p-3.5">
              <div className="text-[22px]">🔩</div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.1em] text-[#b8862a] font-bold mb-0.5">Scheduled</div>
                <div className="font-title text-[18px] font-bold text-[#dde2ec]">{deal.truss.date}</div>
                {deal.truss.notes && <div className="text-[11px] text-[#7d8ba0] mt-1">{deal.truss.notes}</div>}
              </div>
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-hd">Deal Summary</div>
          {[
            ['Stage', deal.stage],
            ['Value', fmt(deal.value)],
            ['Open Tasks', `${deal.todos.filter((t) => !t.done).length} tasks`],
            ['Timeline', `${deal.timeline.length} events`],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between text-[13px] py-1.5 border-b border-[#1e2530] last:border-0">
              <span className="text-[#7d8ba0]">{l}</span><span className="font-medium text-[#dde2ec]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
