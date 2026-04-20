import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { fmt } from '../lib/utils';
import { useAuth } from '../lib/auth';

const blank = {
  contactId: '',
  client: '',
  company: '',
  desc: '',
  amount: '',
  items: '',
  notes: '',
  expiry: '',
  status: 'draft' as const,
};

export default function Quotes() {
  const { quotes, contacts, addQuote, updateQuoteStatus, convertQuoteToDeal, deals } = useStore();
  const { currentUser, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const open = searchParams.get('new') === '1';
  const [form, setForm] = useState(blank);

  const existingDealQuoteIds = new Set(deals.filter((d) => d.quoteId).map((d) => d.quoteId));
  const filtered = useMemo(() => {
    const status = searchParams.get('status');
    return status ? quotes.filter((q) => q.status === status) : quotes;
  }, [quotes, searchParams]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const contact = contacts.find((c) => c.id === Number(form.contactId));
    const client = form.client.trim() || (contact ? `${contact.first} ${contact.last}` : '');
    const company = form.company.trim() || contact?.company || '';
    if (!client || !form.desc.trim()) return;
    addQuote({
      contactId: Number(form.contactId) || 0,
      client,
      company,
      desc: form.desc.trim(),
      amount: Number(form.amount || 0),
      items: form.items.trim(),
      notes: form.notes.trim(),
      expiry: form.expiry || '',
      status: form.status,
      createdBy: currentUser.id,
    });
    setForm(blank);
    setSearchParams({});
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="card">
        <div className="flex gap-2 flex-wrap">
          {['all', 'draft', 'sent', 'accepted', 'rejected'].map((status) => (
            <button
              key={status}
              className={`btn ${searchParams.get('status') === status || (!searchParams.get('status') && status === 'all') ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setSearchParams(status === 'all' ? {} : { status })}
              type="button"
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {open && role === 'admin' && (
        <form onSubmit={submit} className="card">
          <div className="card-hd">Create Quote</div>
          <div className="grid grid-cols-2 gap-3">
            <select className="f-inp" value={form.contactId} onChange={(e) => {
              const contact = contacts.find((c) => c.id === Number(e.target.value));
              setForm({ ...form, contactId: e.target.value, client: contact ? `${contact.first} ${contact.last}` : form.client, company: contact?.company || form.company });
            }}>
              <option value="">Select contact</option>
              {contacts.map((c) => (<option key={c.id} value={c.id}>{c.first} {c.last}</option>))}
            </select>
            <input className="f-inp" placeholder="Client name" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
            <input className="f-inp" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <input className="f-inp" placeholder="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <input className="f-inp col-span-2" placeholder="Description" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            <textarea className="f-inp f-textarea col-span-2" placeholder="Items / breakdown" value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} />
            <textarea className="f-inp f-textarea col-span-2" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <input className="f-inp" type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
            <select className="f-inp" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit">Save Quote</button>
            <button className="btn btn-ghost" type="button" onClick={() => setSearchParams({})}>Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-3">
        {filtered.map((q) => (
          <div key={q.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-lg font-semibold">{q.client}</div>
                <div className="text-sm text-[var(--text2)]">{q.company || 'No company'} · Expires {q.expiry || '—'}</div>
                <div className="text-sm text-[var(--text2)] mt-2">{q.desc}</div>
              </div>
              <div className="text-right">
                <div className="font-title text-3xl font-bold text-[var(--forge)]">{fmt(q.amount)}</div>
                <div className="mt-1"><span className={`badge badge-${q.status}`}>{q.status}</span></div>
              </div>
            </div>
            {q.items && <div className="rounded-xl border border-[var(--border)] bg-[var(--bg3)] p-3 whitespace-pre-wrap text-sm text-[var(--text2)]">{q.items}</div>}
            <div className="flex gap-2 flex-wrap">
              <button className="btn btn-ghost" onClick={() => updateQuoteStatus(q.id, 'draft')}>Draft</button>
              <button className="btn btn-blue" onClick={() => updateQuoteStatus(q.id, 'sent')}>Mark Sent</button>
              <button className="btn btn-green" onClick={() => updateQuoteStatus(q.id, 'accepted')}>Accept</button>
              <button className="btn btn-red" onClick={() => updateQuoteStatus(q.id, 'rejected')}>Reject</button>
              {!existingDealQuoteIds.has(q.id) && <button className="btn btn-primary" onClick={() => convertQuoteToDeal(q.id)}>Convert to Deal</button>}
            </div>
          </div>
        ))}
        {!filtered.length && <div className="card text-[var(--text2)]">No quotes match this filter.</div>}
      </div>
    </div>
  );
}
