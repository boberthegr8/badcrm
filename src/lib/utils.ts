import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const COLORS = ['#c8783a','#3d7fc1','#3a9e6a','#7a5fbf','#b85050','#3a8e9e','#8e7a3a'];

export const gc = (n?: string) => {
  let h = 0;
  for (const c of (n || '?')) h = c.charCodeAt(0) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
};

export const ini = (n?: string) => 
  (n || '?').split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2);

export const td = () => new Date().toISOString().slice(0, 10);

export const fmt = (n?: number | string) => 
  '$' + Number(n || 0).toLocaleString();

export const ago = (ts: number) => {
  const d = Date.now() - ts;
  if (d < 60e3) return 'just now';
  if (d < 36e5) return Math.floor(d / 60e3) + 'm ago';
  if (d < 864e5) return Math.floor(d / 36e5) + 'h ago';
  return Math.floor(d / 864e5) + 'd ago';
};

export const fmtTime = (ts: number) => 
  new Date(ts).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: true });

export const fmtDateShort = (ts: number) => 
  new Date(ts).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });

export const fmtHours = (ms: number) => {
  if (ms < 0) return '0h 0m';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h + "h " + m + "m";
};
