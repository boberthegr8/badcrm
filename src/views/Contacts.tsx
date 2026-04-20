import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { gc, ini } from '../lib/utils';
import { useAuth } from '../lib/auth';

const blank = { first: '', last: '', company: '', email: '', phone: '', status: 'lead' as const };

export default function Contacts() {
  const { contacts, addContact } = useStore();
  const { role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const open = searchParams.get('new') === '1';
  const [form, setForm] = useState(blank);

  const filtered = useMemo(() => {
    const q = (searchParams.get('q') || '').toLowerCase().trim();
    if (!q) return contacts;
    return contacts.filter((c) => [c.first, c.last, c.company, c.email, c.phone].join(' ').toLowerCase().includes(q));
  }, [contacts, searchParams]);

  const close = () => {
    setSearchParams({});
    setForm(blank);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first.trim() || !form.last.trim()) return;
    addContact({ ...form, first: form.first.trim(), last: form.last.trim() });
    close();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="card">
        <div className="flex items-center gap-3">
          <input
            className="f-inp max-w-md"
            placeholder="Search contacts, company, email..."
            defaultValue={searchParams.get('q') || ''}
            onChange={(e) => {
              const q = e.target.value.trim();
              setSearchParams(q ? { q, ...(open ? { new: '1' } : {}) } : open ? { new: '1' } : {});
            }}
          />
          <div className="text-sm text-[var(--text2)]">{filtered.length} contact{filtered.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {open && role === 'admin' && (
        <form onSubmit={submit} className="card">
          <div className="card-hd">Add Contact</div>
          <div className="grid grid-cols-2 gap-3">
            <input className="f-inp" placeholder="First name" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
            <input className="f-inp" placeholder="Last name" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} />
            <input className="f-inp" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <input className="f-inp" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="f-inp" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select className="f-inp" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
              <option value="lead">Lead</option>
              <option value="active">Active</option>
              <option value="prospect">Prospect</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit">Save Contact</button>
            <button className="btn btn-ghost" type="button" onClick={close}>Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-[#0e1117] border border-[#1e2530] rounded-[14px] overflow-hidden">
        <div className="grid grid-cols-[2fr_1.3fr_1.3fr_110px] px-4 py-2 bg-[#141820] border-b border-[#1e2530] text-[10px] uppercase tracking-[0.1em] text-[#3d4a5c] font-semibold">
          <div>Contact</div>
          <div>Company</div>
          <div>Email</div>
          <div>Status</div>
        </div>
        {filtered.map((c) => (
          <Link
            to={`/contacts/${c.id}`}
            key={c.id}
            className="grid grid-cols-[2fr_1.3fr_1.3fr_110px] px-4 py-3 border-b border-[#1e2530] items-center last:border-0 hover:bg-[#141820] transition-colors no-underline"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg text-[11px] flex items-center justify-center font-bold text-white shrink-0" style={{ background: gc(c.first + c.last) }}>
                {ini(`${c.first} ${c.last}`)}
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-[#dde2ec] truncate">{c.first} {c.last}</div>
                <div className="text-[11px] text-[#7d8ba0] truncate">{c.phone || 'No phone'}</div>
              </div>
            </div>
            <div className="text-[13px] text-[#dde2ec] truncate">{c.company || '—'}</div>
            <div className="text-[12px] text-[#7d8ba0] truncate">{c.email || '—'}</div>
            <div><span className={`badge badge-${c.status}`}>{c.status}</span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
