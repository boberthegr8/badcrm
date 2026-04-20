import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useParams } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './views/Dashboard';
import Contacts from './views/Contacts';
import Quotes from './views/Quotes';
import Pipeline from './views/Pipeline';
import Todos from './views/Todos';
import DeliveryBoard from './views/Delivery';
import Users from './views/Users';
import PunchClock from './views/PunchClock';
import ClientProfile from './views/ClientProfile';
import DealDetail from './views/DealDetail';
import Analytics from './views/Analytics';
import Payroll from './views/Payroll';
import { useStore } from './lib/store';

function PortalRep() {
  const { contacts, quotes, deals } = useStore();
  const recent = contacts.slice(0, 6).map((c) => ({
    id: c.id,
    name: `${c.first} ${c.last}`,
    company: c.company,
    quotes: quotes.filter((q) => q.contactId === c.id).length,
    deals: deals.filter((d) => d.client === `${c.first} ${c.last}`).length,
  }));

  return (
    <div className="grid grid-cols-[320px_1fr] gap-4">
      <div className="card">
        <div className="card-hd">Client Threads</div>
        {recent.map((item) => (
          <div key={item.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg3)] p-3">
            <div className="text-sm font-semibold">{item.name}</div>
            <div className="text-xs text-[var(--text2)]">{item.company || 'No company'}</div>
            <div className="mt-2 flex gap-2 text-[11px]">
              <span className="badge badge-sent">{item.quotes} Quotes</span>
              <span className="badge badge-active">{item.deals} Deals</span>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-hd">Portal Module Status</div>
        <div className="text-sm text-[var(--text2)] leading-6">
          This panel is now a clean React placeholder instead of dead text. It gives you a stable route you can build on for
          client messaging, quote approvals, delivery updates, and document sharing.
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg3)] p-4">
          <div className="text-sm font-semibold mb-2">Suggested next build</div>
          <ul className="text-sm text-[var(--text2)] list-disc pl-5 space-y-1">
            <li>threaded client messages</li>
            <li>public quote approval link</li>
            <li>delivery status cards</li>
            <li>document vault and signoff</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function PortalClient() {
  const { token } = useParams();
  return (
    <div className="min-h-screen w-full bg-black text-white flex items-center justify-center p-8">
      <div className="max-w-xl w-full card">
        <div className="text-2xl font-bold text-[var(--forge)]">Forge Client Portal</div>
        <div className="text-sm text-[var(--text2)]">
          Public route is working. Token: <span className="text-white font-medium">{token}</span>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg3)] p-4 text-sm text-[var(--text2)]">
          This can become your client-facing quote approval and delivery tracker page.
        </div>
        <Link to="/" className="btn btn-primary w-fit">Back to App</Link>
      </div>
    </div>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen font-sans antialiased overflow-hidden text-[var(--text)]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/portal/:token" element={<PortalClient />} />
        <Route
          path="/*"
          element={
            <AppLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/contacts/:id" element={<ClientProfile />} />
                <Route path="/quotes" element={<Quotes />} />
                <Route path="/pipeline" element={<Pipeline />} />
                <Route path="/pipeline/:id" element={<DealDetail />} />
                <Route path="/todos" element={<Todos />} />
                <Route path="/delivery" element={<DeliveryBoard />} />
                <Route path="/users" element={<Users />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/payroll" element={<Payroll />} />
                <Route path="/punch" element={<PunchClock />} />
                <Route path="/portal" element={<PortalRep />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
