import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { ini, gc } from '../lib/utils';
import { LayoutGrid, Users, FileText, Trello, CheckSquare, Truck, Users2, BarChart2, DollarSign, Clock, ChevronRight, LayoutTemplate } from 'lucide-react';

export default function Sidebar() {
  const { currentUser, role } = useAuth();
  const { users, setCurrentUser, todos, contacts, quotes, deals } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems: any[] = [
    { section: 'Main', path: '/', label: 'Dashboard', icon: LayoutGrid, restrict: ['driver', 'foreman'] },
    { path: '/contacts', label: 'Contacts', icon: Users, badge: role === 'admin' ? contacts.length : undefined, restrict: ['driver', 'foreman'] },
    { path: '/quotes', label: 'Quotes', icon: FileText, badge: quotes.length, restrict: ['driver', 'foreman'] },
    { path: '/pipeline', label: 'Pipeline', icon: Trello, badge: deals.length, restrict: ['driver', 'foreman'] },
    { section: 'Ops', path: '/todos', label: 'To-do List', icon: CheckSquare, badge: todos.filter((t) => !t.done).length },
    { path: '/delivery', label: 'Delivery', icon: Truck },
    { path: '/users', label: 'Users', icon: Users2, restrict: ['driver', 'foreman'] },
    { path: '/analytics', label: 'Analytics', icon: BarChart2, restrict: ['driver'] },
    { path: '/payroll', label: 'Payroll', icon: DollarSign, restrict: ['driver', 'foreman'] },
    { path: '/punch', label: 'Punch Clock', icon: Clock },
    { section: 'Portal', path: '/portal', label: 'Portal Threads', icon: LayoutTemplate, restrict: ['driver'] },
  ];

  const filteredNav = navItems.filter((item) => !(item.restrict as readonly string[] | undefined)?.includes(role));

  return (
    <div className="w-[240px] bg-black/20 border-r border-[var(--border)] flex flex-col flex-shrink-0 relative backdrop-blur-md z-20">
      <div className="p-6 pb-5 border-b border-[var(--border)] flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-white flex items-center justify-center shrink-0" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
        <div className="leading-none">
          <div className="font-sans text-[16px] font-bold text-white tracking-[-0.02em]">Forge 2.0</div>
          <div className="text-[10px] text-[var(--text3)] uppercase tracking-[0.08em] mt-1">Vite + React</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/'));
          return (
            <React.Fragment key={item.path}>
              {'section' in item && item.section && (
                <div className="pt-4 px-3.5 pb-1.5 text-[10px] tracking-[0.12em] uppercase text-[#3d4a5c] font-semibold">
                  {item.section}
                </div>
              )}
              <div
                className={"flex items-center gap-2.5 py-2.5 px-3 mx-3 my-1 rounded-md cursor-pointer text-[14px] transition-all relative select-none " +
                  (isActive ? "bg-[var(--bg2)] text-[var(--text)] font-medium" : "text-[var(--text2)] hover:text-[var(--text)] border border-transparent")}
                onClick={() => navigate(item.path)}
              >
                <Icon className={"w-4 h-4 shrink-0 transition-opacity " + (isActive ? "opacity-100" : "opacity-70")} />
                {item.label}
                {'badge' in item && item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-auto text-[10px] font-bold py-0.5 px-2 rounded-full min-w-[20px] text-center text-[var(--text)] bg-[var(--bg4)] border border-[var(--border2)]">
                    {item.badge}
                  </span>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="p-3.5 border-t border-[var(--border)] flex items-center gap-2.5 cursor-pointer hover:bg-[var(--bg3)] transition-colors" onClick={() => setMenuOpen(!menuOpen)}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center font-sans text-xs font-bold text-white shrink-0" style={{ background: gc(currentUser.first + currentUser.last) }}>
          {ini(currentUser.first + ' ' + currentUser.last)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-medium text-[var(--text)] truncate">{currentUser.first} {currentUser.last}</div>
          <div className="text-[10px] text-[var(--text3)] uppercase tracking-[0.06em] mt-px truncate">{currentUser.role}</div>
        </div>
        <ChevronRight className={"w-4 h-4 text-[var(--text3)] transition-transform " + (menuOpen ? "-rotate-90" : "")} />
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute bottom-[70px] left-2 right-2 bg-[var(--bg2)] border border-[var(--border)] rounded-xl overflow-hidden z-50 shadow-2xl backdrop-blur-md">
            <div className="px-3 py-2 border-b border-[var(--border)] text-[10px] uppercase tracking-[0.1em] text-[var(--text3)] font-semibold">Switch User</div>
            <div className="max-h-[200px] overflow-y-auto">
              {users.map((u) => (
                <div
                  key={u.id}
                  className={"flex items-center gap-2.5 p-2 px-3 cursor-pointer transition-colors hover:bg-[var(--bg3)] " + (u.id === currentUser.id ? "bg-[var(--bg3)]" : "")}
                  onClick={() => {
                    setCurrentUser(u.id);
                    setMenuOpen(false);
                    if (u.role === 'driver' && !['/delivery', '/todos', '/punch'].includes(location.pathname)) navigate('/delivery');
                    if (u.role === 'foreman' && !['/delivery', '/todos', '/punch', '/analytics'].includes(location.pathname)) navigate('/delivery');
                  }}
                >
                  <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-[10px] font-bold text-white" style={{ background: gc(u.first + u.last) }}>
                    {ini(u.first + ' ' + u.last)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-[var(--text)] truncate">{u.first} {u.last}</div>
                    <div className={"text-[10px] font-semibold uppercase tracking-[0.05em] truncate " + (u.role === 'admin' ? "text-[var(--forge)]" : "text-[var(--blue)]")}>{u.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
