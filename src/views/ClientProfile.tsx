import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { ago, fmt, gc, ini } from '../lib/utils';
import { useAuth } from '../lib/auth';

const NOTE_COLORS = { note: '#c8783a', call: '#3d7fc1', visit: '#3a9e6a', email: '#7a5fbf' } as const;

export default function ClientProfile() {
  const { id } = useParams<{ id: string }>();
  const { contacts, quotes, deals, notes, users, addNote } = useStore();
  const { currentUser, role } = useAuth();
  const contact = contacts.find((c) => c.id === Number(id));
  const [text, setText] = useState('');
  const [type, setType] = useState<'note' | 'call' | 'visit' | 'email'>('note');

  const cQuotes = useMemo(() => quotes.filter((q) => q.contactId === Number(id)), [quotes, id]);
  const cDeals = useMemo(() => deals.filter((d) => d.client === `${contact?.first} ${contact?.last}`), [deals, contact]);
  const cNotes = useMemo(() => notes.filter((n) => n.contactId === Number(id)), [notes, id]);
  if (!contact) return <div className="card">Contact not found.</div>;

  const totalQ = cQuotes.reduce((sum, q) => sum + Number(q.amount), 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addNote({ contactId: contact.id, type, text: text.trim(), userId: currentUser.id });
    setText('');
  };

  return (
    <div className="grid grid-cols-[1fr_340px] gap-4">
      <div className="flex flex-col gap-4">
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-2xl text-sm font-bold flex items-center justify-center text-white" style={{ background: gc(contact.first + contact.last) }}>
                {ini(`${contact.first} ${contact.last}`)}
              </div>
              <div>
                <div className="text-2xl font-bold">{contact.first} {contact.last}</div>
                <div className="text-sm text-[var(--text2)]">{contact.company || 'No company'} · Since {contact.date}</div>
                <div className="mt-2"><span className={`badge badge-${contact.status}`}>{contact.status}</span></div>
              </div>
            </div>
            <Link className="btn btn-primary no-underline" to="/quotes?new=1">+ New Quote</Link>
          </div>
        </div>

        <div className="card">
          <div className="card-hd">Quotes</div>
          {cQuotes.length ? cQuotes.map((q) => (
            <div key={q.id} className="flex items-center justify-between border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
              <div>
                <div className="font-medium">{q.desc}</div>
                <div className="text-xs text-[var(--text2)]">Expiry {q.expiry || '—'}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-[var(--forge)]">{fmt(q.amount)}</div>
                <span className={`badge badge-${q.status}`}>{q.status}</span>
              </div>
            </div>
          )) : <div className="text-sm text-[var(--text2)]">No quotes yet.</div>}
        </div>

        <div className="card">
          <div className="card-hd">Notes & Call Log ({cNotes.length})</div>
          {role === 'admin' && (
            <form onSubmit={submit} className="grid gap-3">
              <div className="flex gap-3">
                <select className="f-inp max-w-[180px]" value={type} onChange={(e) => setType(e.target.value as any)}>
                  <option value="note">Note</option>
                  <option value="call">Call</option>
                  <option value="visit">Visit</option>
                  <option value="email">Email</option>
                </select>
                <button className="btn btn-primary" type="submit">Add Note</button>
              </div>
              <textarea className="f-inp f-textarea" placeholder="What happened?" value={text} onChange={(e) => setText(e.target.value)} />
            </form>
          )}

          <div className="flex flex-col gap-3 max-h-80 overflow-y-auto">
            {cNotes.length ? cNotes.map((n) => (
              <div key={n.id} className="flex gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                <div className="w-2 h-2 rounded-full mt-2 shrink-0" style={{ background: NOTE_COLORS[n.type] }} />
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: NOTE_COLORS[n.type] }}>{n.type}</div>
                  <div className="text-sm">{n.text}</div>
                  <div className="text-xs text-[var(--text2)] mt-1">{ago(n.ts)} · {users.find((u) => u.id === n.userId)?.first || 'Unknown'}</div>
                </div>
              </div>
            )) : <div className="text-sm text-[var(--text2)]">No notes yet.</div>}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="card">
          <div className="card-hd">Contact Details</div>
          {[
            ['Name', `${contact.first} ${contact.last}`],
            ['Company', contact.company || '—'],
            ['Email', contact.email || '—'],
            ['Phone', contact.phone || '—'],
            ['Status', contact.status],
            ['Since', contact.date],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
              <span className="text-[var(--text2)]">{l}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-hd">Summary</div>
          {[
            ['Quotes', cQuotes.length],
            ['Accepted', cQuotes.filter((q) => q.status === 'accepted').length],
            ['Total Value', fmt(totalQ)],
            ['Active Deals', cDeals.length],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
              <span className="text-[var(--text2)]">{l}</span>
              <span className="font-semibold">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
