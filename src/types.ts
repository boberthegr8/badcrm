export type Role = 'admin' | 'foreman' | 'driver';

export interface User {
  id: number;
  first: string;
  last: string;
  role: Role;
}

export interface Contact {
  id: number;
  first: string;
  last: string;
  email: string;
  company: string;
  phone: string;
  status: 'lead' | 'active' | 'prospect' | 'inactive';
  date: string;
  ts: number;
}

export interface Quote {
  id: number;
  contactId: number;
  client: string;
  company: string;
  desc: string;
  amount: number;
  items: string;
  notes: string;
  expiry: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  date: string;
  ts: number;
  revisions?: Revision[];
  createdBy?: number;
}

export interface Revision {
  v: number;
  amount: number;
  desc: string;
  items: string;
  reason: string;
  ts: number;
  by: string;
}

export interface Deal {
  id: number;
  quoteId: number | null;
  client: string;
  company: string;
  value: number;
  stage: string;
  date: string;
  todos: DealTodo[];
  timeline: DealTimeline[];
  steps: string[];
  truss: Truss | null;
  ts: number;
}

export interface DealTodo {
  id: number;
  text: string;
  done: boolean;
  priority: 'high' | 'med' | 'low';
}

export interface DealTimeline {
  id: number;
  name: string;
  date: string;
  type: 'milestone' | 'meeting' | 'delivery' | 'payment';
  done: boolean;
}

export interface Truss {
  date: string;
  notes: string;
}

export interface Todo {
  id: number;
  text: string;
  done: boolean;
  priority: 'high' | 'med' | 'low';
  dealId: number | null;
  dealName?: string;
  ts: number;
}

export interface Delivery {
  id: number;
  customer: string;
  address: string;
  date: string;
  slot: string; // priority-1, am, pm, etc.
  driver: string;
  hardware: string;
  call: string;
  comments: string;
  status: 'scheduled' | 'onroute' | 'delivered' | 'issue';
}

export interface Activity {
  txt: string;
  ts: number;
}

export interface Note {
  id: number;
  contactId: number;
  type: 'note' | 'call' | 'visit' | 'email';
  text: string;
  ts: number;
  userId: number;
}

export interface Punch {
  id: number;
  userId: number;
  type: 'in' | 'out';
  ts: number;
}

export interface Shift {
  inTs: number;
  outTs: number | null;
  dur: number;
  user?: User;
}
