import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { gc, ini } from '../lib/utils';
import { useAuth } from '../lib/auth';

const blank = { first: '', last: '', role: 'driver' as const };

export default function Users() {
  const { users, currentUserId, setCurrentUser, removeUser, addUser } = useStore();
  const { role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [form, setForm] = useState(blank);

  if (role !== 'admin') return <div className="card">Admin only.</div>;

  return (
    <div className="flex flex-col gap-4">
      {searchParams.get('new') === '1' && (
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!form.first.trim() || !form.last.trim()) return;
          addUser({ ...form, first: form.first.trim(), last: form.last.trim() });
          setForm(blank);
          setSearchParams({});
        }} className="card">
          <div className="card-hd">Add User</div>
          <div className="grid grid-cols-3 gap-3">
            <input className="f-inp" placeholder="First name" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
            <input className="f-inp" placeholder="Last name" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} />
            <select className="f-inp" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as any })}>
              <option value="admin">Admin</option>
              <option value="foreman">Foreman</option>
              <option value="driver">Driver</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit">Save User</button>
            <button className="btn btn-ghost" type="button" onClick={() => setSearchParams({})}>Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-[#0e1117] border border-[#1e2530] rounded-[14px] overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_2fr_100px] px-4 py-2 bg-[#141820] border-b border-[#1e2530] text-[10px] uppercase tracking-[0.1em] text-[#3d4a5c] font-semibold">
          <div>User</div><div>Role</div><div>Permissions</div><div></div>
        </div>
        {users.map((u) => (
          <div key={u.id} className="grid grid-cols-[2fr_1fr_2fr_100px] px-4 py-3 border-b border-[#1e2530] items-center last:border-0 hover:bg-[#141820] transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0" style={{ background: gc(u.first + u.last) }}>{ini(`${u.first} ${u.last}`)}</div>
              <div>
                <div className="text-[13.5px] font-medium text-[#dde2ec]">{u.first} {u.last}</div>
                {u.id === currentUserId && <div className="text-[10px] text-[#c8783a] font-semibold mt-px">● Currently active</div>}
              </div>
            </div>
            <div><span className="badge badge-sent">{u.role}</span></div>
            <div className="text-[12px] text-[#7d8ba0] leading-snug pr-4">{u.role === 'admin' ? 'Full access' : u.role === 'foreman' ? 'Ops + analytics' : 'Delivery, to-dos, punch clock'}</div>
            <div className="flex gap-1.5 items-center justify-end">
              <button className="btn-icon" onClick={() => setCurrentUser(u.id)} title="Switch user">→</button>
              {u.id !== currentUserId && <button className="btn-icon" onClick={() => removeUser(u.id)} title="Remove user">×</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
