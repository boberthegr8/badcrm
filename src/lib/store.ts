import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User, Contact, Quote, Deal, Todo,
  Delivery, Activity, Note, Punch
} from '../types';

interface AppState {
  currentUserId: number;
  users: User[];
  contacts: Contact[];
  quotes: Quote[];
  deals: Deal[];
  todos: Todo[];
  deliveries: Delivery[];
  activity: Activity[];
  notes: Note[];
  punches: Punch[];
  nid: number;

  setCurrentUser: (id: number) => void;
  logActivity: (txt: string) => void;

  addUser: (user: Omit<User, 'id'>) => void;
  removeUser: (id: number) => void;

  addContact: (c: Omit<Contact, 'id' | 'ts' | 'date'>) => number;
  addQuote: (q: Omit<Quote, 'id' | 'ts' | 'date'>) => number;
  updateQuoteStatus: (id: number, status: Quote['status']) => void;
  convertQuoteToDeal: (quoteId: number, stage?: string) => void;

  addDeal: (d: Omit<Deal, 'id' | 'ts' | 'date'>) => number;
  updateDealStage: (dealId: number, stage: string) => void;
  addDealStep: (dealId: number, step: string) => void;
  addDealTask: (dealId: number, text: string, priority?: 'high' | 'med' | 'low') => void;
  toggleDealTask: (dealId: number, todoId: number) => void;
  setDealTruss: (dealId: number, date: string, notes: string) => void;

  addNote: (n: Omit<Note, 'id' | 'ts'>) => void;

  setTodos: (todos: Todo[]) => void;
  addTodo: (todo: Omit<Todo, 'id' | 'ts'>) => void;

  setDeliveries: (deliveries: Delivery[]) => void;
  addDelivery: (delivery: Omit<Delivery, 'id'>) => void;
  updateDelivery: (id: number, patch: Partial<Delivery>) => void;

  setPunches: (punches: Punch[]) => void;
  addPunch: (userId: number, type: Punch['type']) => void;
}

const td = () => new Date().toISOString().slice(0, 10);
const nextId = (nid: number) => nid + 1;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUserId: 1,
      users: [
        { id: 1, first: 'Rob', last: 'Flagg', role: 'admin' },
        { id: 2, first: 'Driver', last: '1', role: 'driver' },
        { id: 3, first: 'Driver', last: '2', role: 'driver' },
        { id: 4, first: 'Foreman', last: 'Mike', role: 'foreman' },
      ],
      contacts: [
        { id: 1, first: 'Michael', last: 'Scott', email: 'm.scott@dundermifflin.com', company: 'Dunder Mifflin', phone: '', status: 'active', date: '2024-05-15', ts: Date.now() - 864e5 * 300 },
        { id: 2, first: 'Wayne', last: 'Young', email: 'wayne@beaverhome.ca', company: 'Beaver Home', phone: '705-555-0101', status: 'lead', date: '2026-02-03', ts: Date.now() - 864e5 * 70 },
      ],
      quotes: [
        {
          id: 1,
          contactId: 2,
          client: 'Wayne Young',
          company: 'Beaver Home',
          desc: 'Full framing package including lumber, hardware, and delivery',
          amount: 22500,
          items: 'Framing lumber — $14,500\nHardware & fasteners — $1,200\nDelivery & crane — $2,800\nLabour allowance — $4,000',
          notes: '30-day payment terms.',
          expiry: '2026-05-15',
          status: 'sent',
          date: '2026-03-01',
          ts: Date.now() - 864e5 * 45,
          createdBy: 1,
        },
      ],
      deals: [
        {
          id: 1,
          quoteId: null,
          client: 'Michael Scott',
          company: 'Dunder Mifflin',
          value: 45000,
          stage: 'Framing',
          date: '2026-01-15',
          todos: [],
          timeline: [],
          steps: ['Confirm framing start date', 'Verify site access and crane timing'],
          truss: { date: '2026-04-22', notes: 'Crane booked' },
          ts: Date.now() - 864e5 * 90,
        },
      ],
      todos: [],
      deliveries: [
        { id: 901, customer: 'George Masterville', address: 'Savannah Ridge Drive, Brantford', date: '2026-04-14', slot: 'priority-1', driver: 'Driver 1', hardware: '1 - Yes', call: 'Yes', comments: '', status: 'delivered' },
        { id: 902, customer: 'Adam - Boss', address: 'Burford Home Hardware', date: '2026-04-14', slot: 'priority-2', driver: 'Driver 1', hardware: '', call: '', comments: '', status: 'delivered' },
        { id: 903, customer: "Josh's Home", address: '524 Broad Street East, Dunnville', date: '2026-04-14', slot: 'priority-3', driver: 'Driver 2', hardware: '1 - Yes', call: 'Yes', comments: '', status: 'onroute' },
        { id: 904, customer: 'Wayne Young', address: '1200 Brant County Hwy 5, Brantford', date: '2026-04-14', slot: 'am', driver: 'Driver 1', hardware: '2 - Yes', call: '', comments: 'Framing lumber only', status: 'scheduled' },
      ],
      activity: [
        { txt: 'Wayne Young quote sent — $22,500', ts: Date.now() - 864e5 * 45 },
      ],
      notes: [],
      punches: [],
      nid: 1000,

      setCurrentUser: (id) => set({ currentUserId: id }),
      logActivity: (txt) => set((state) => ({ activity: [{ txt, ts: Date.now() }, ...state.activity].slice(0, 50) })),

      addUser: (user) =>
        set((state) => {
          const id = nextId(state.nid);
          return {
            users: [...state.users, { ...user, id }],
            nid: id,
            activity: [{ txt: `User added — ${user.first} ${user.last} (${user.role})`, ts: Date.now() }, ...state.activity].slice(0, 50),
          };
        }),

      removeUser: (id) => set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      addContact: (c) => {
        const { nid, contacts } = get();
        const id = nextId(nid);
        const newContact = { ...c, id, date: td(), ts: Date.now() };
        set({ contacts: [newContact, ...contacts], nid: id });
        get().logActivity(`Contact added — ${newContact.first} ${newContact.last}`);
        return id;
      },

      addQuote: (q) => {
        const { nid, quotes } = get();
        const id = nextId(nid);
        const newQuote = { ...q, id, date: td(), ts: Date.now() };
        set({ quotes: [newQuote, ...quotes], nid: id });
        get().logActivity(`Quote created — ${newQuote.client} (${newQuote.amount.toLocaleString()})`);
        return id;
      },

      updateQuoteStatus: (id, status) => set((state) => ({ quotes: state.quotes.map((q) => (q.id === id ? { ...q, status } : q)) })),

      convertQuoteToDeal: (quoteId, stage = 'Quoting') => {
        const quote = get().quotes.find((q) => q.id === quoteId);
        if (!quote) return;
        const already = get().deals.find((d) => d.quoteId === quoteId);
        if (already) return;
        get().updateQuoteStatus(quoteId, 'accepted');
        get().addDeal({
          quoteId,
          client: quote.client,
          company: quote.company,
          value: Number(quote.amount),
          stage,
          todos: [],
          timeline: [],
          steps: ['Call client to confirm next action'],
          truss: null,
        });
      },

      addDeal: (d) => {
        const { nid, deals } = get();
        const id = nextId(nid);
        const newDeal = { ...d, id, date: td(), ts: Date.now() };
        set({ deals: [newDeal, ...deals], nid: id });
        get().logActivity(`Deal added — ${newDeal.client} (${newDeal.stage})`);
        return id;
      },

      updateDealStage: (dealId, stage) => set((state) => ({ deals: state.deals.map((d) => (d.id === dealId ? { ...d, stage } : d)) })),
      addDealStep: (dealId, step) => set((state) => ({ deals: state.deals.map((d) => d.id === dealId ? { ...d, steps: [...d.steps, step] } : d) })),
      addDealTask: (dealId, text, priority = 'med') => set((state) => ({ deals: state.deals.map((d) => d.id === dealId ? { ...d, todos: [...d.todos, { id: Date.now(), text, done: false, priority }] } : d) })),
      toggleDealTask: (dealId, todoId) => set((state) => ({ deals: state.deals.map((d) => d.id === dealId ? { ...d, todos: d.todos.map((t) => t.id === todoId ? { ...t, done: !t.done } : t) } : d) })),
      setDealTruss: (dealId, date, notes) => set((state) => ({ deals: state.deals.map((d) => d.id === dealId ? { ...d, truss: { date, notes } } : d) })),

      addNote: (n) => set((state) => {
        const id = nextId(state.nid);
        return { notes: [{ ...n, id, ts: Date.now() }, ...state.notes], nid: id };
      }),

      setTodos: (todos) => set({ todos }),
      addTodo: (todo) => set((state) => ({ todos: [{ ...todo, id: Date.now(), ts: Date.now() }, ...state.todos] })),

      setDeliveries: (deliveries) => set({ deliveries }),
      addDelivery: (delivery) => set((state) => ({ deliveries: [{ ...delivery, id: nextId(state.nid) }, ...state.deliveries], nid: nextId(state.nid) })),
      updateDelivery: (id, patch) => set((state) => ({ deliveries: state.deliveries.map((d) => d.id === id ? { ...d, ...patch } : d) })),

      setPunches: (punches) => set({ punches }),
      addPunch: (userId, type) => set((state) => ({ punches: [...state.punches, { id: Date.now(), userId, type, ts: Date.now() }] })),
    }),
    { name: 'forge2-state' },
  ),
);
