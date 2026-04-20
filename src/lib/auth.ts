import { createContext, useContext, ReactNode } from "react";
import { useStore } from "./store";
import type { Role, User } from "../types";

export function useAuth() {
  const currentUserId = useStore(s => s.currentUserId);
  const users = useStore(s => s.users);
  
  const currentUser = users.find(u => u.id === currentUserId) || users[0];
  const role = currentUser?.role || 'admin';

  const can = (action: string) => {
    if (role === 'admin') return true;
    if (role === 'foreman') return ['view_delivery','add_delivery','edit_delivery','del_delivery','view_todos'].includes(action);
    if (role === 'driver') return ['view_delivery','view_todos'].includes(action);
    return false;
  };

  return { currentUser, role, can };
}
