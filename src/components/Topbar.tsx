import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role } = useAuth();

  const getTitle = () => {
    const p = location.pathname;
    if (p === '/') return 'Dashboard';
    if (p === '/contacts') return 'Contacts';
    if (p.startsWith('/contacts/')) return 'Client Profile';
    if (p === '/quotes') return 'Quotes';
    if (p === '/pipeline') return 'Pipeline';
    if (p.startsWith('/pipeline/')) return 'Deal Details';
    if (p === '/todos') return 'To-do List';
    if (p === '/delivery') return 'Delivery Board';
    if (p === '/users') return 'Users';
    if (p === '/punch') return 'Punch Clock';
    if (p === '/analytics') return 'Analytics';
    if (p === '/payroll') return 'Payroll';
    if (p.startsWith('/portal')) return 'Portal';
    return 'Forge';
  };

  const renderActions = () => {
    const p = location.pathname;
    if (p === '/contacts' && role === 'admin') return <button className="tb-btn p" onClick={() => navigate('/contacts?new=1')}>+ Add Contact</button>;
    if (p === '/quotes' && role === 'admin') return <button className="tb-btn p" onClick={() => navigate('/quotes?new=1')}>+ New Quote</button>;
    if (p.startsWith('/pipeline/')) return <button className="tb-btn" onClick={() => navigate('/pipeline')}>← Pipeline</button>;
    if (p === '/delivery' && role !== 'driver') return <button className="tb-btn p" onClick={() => navigate('/delivery?new=1')}>+ Schedule Delivery</button>;
    if (p.startsWith('/contacts/')) return (
      <>
        <button className="tb-btn" onClick={() => navigate('/contacts')}>← Contacts</button>
        {role === 'admin' && <button className="tb-btn p" onClick={() => navigate('/quotes?new=1')}>+ New Quote</button>}
      </>
    );
    if (p === '/users' && role === 'admin') return <button className="tb-btn p" onClick={() => navigate('/users?new=1')}>+ Add User</button>;
    return null;
  };

  return (
    <div className="h-[64px] bg-black/10 backdrop-blur-md border-b border-[var(--border)] flex items-center px-6 gap-3 shrink-0 z-10">
      <div className="font-sans text-[24px] font-bold text-[#ffffff] flex-1 tracking-[-0.02em]">
        {getTitle()}
      </div>
      <div className="flex gap-2 items-center">
        {renderActions()}
      </div>
    </div>
  );
}
