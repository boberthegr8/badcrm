import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { fmt } from '../lib/utils';

const STAGES = ['Quoting', 'Site Visit', 'Engineering', 'Permit', 'Framing', 'Truss Install', 'Complete'];

export default function Pipeline() {
  const navigate = useNavigate();
  const { deals, updateDealStage } = useStore();

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 h-[calc(100vh-120px)]">
      {STAGES.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage);
        return (
          <div key={stage} className="flex-none w-[280px] bg-[#0e1117] border border-[#1e2530] rounded-[14px] flex flex-col max-h-full">
            <div className="p-3.5 pb-2.5 border-b border-[#1e2530] shrink-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#7d8ba0] flex items-center gap-2">
                {stage}
                <span className="bg-[#1b2029] text-[#3d4a5c] text-[10px] py-0.5 px-2 rounded-full font-semibold">{stageDeals.length}</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5">
              {stageDeals.map((d) => (
                <div key={d.id} className="bg-[#141820] border border-[#1e2530] rounded-xl p-3 mb-2 transition-colors">
                  <div onClick={() => navigate(`/pipeline/${d.id}`)} className="cursor-pointer">
                    <div className="text-[13.5px] font-semibold text-[#dde2ec] mb-0.5 font-['Syne']">{d.client}</div>
                    <div className="text-[12px] text-[#7d8ba0] mb-2">{d.company}</div>
                    <div className="text-[13px] font-semibold text-[#c8783a]">{fmt(d.value)}</div>
                  </div>
                  <div className="mt-3">
                    <select className="f-inp text-xs" value={d.stage} onChange={(e) => updateDealStage(d.id, e.target.value)}>
                      {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              ))}
              {!stageDeals.length && <div className="p-4 text-center text-[#232d3a] text-[12px]">Empty</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
