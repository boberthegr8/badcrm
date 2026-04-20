import React, { useState } from 'react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import type { Todo } from '../types';

export default function Todos() {
  const { todos, setTodos, logActivity, nid } = useStore();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<'high' | 'med' | 'low'>('med');

  const addTodo = () => {
    if (!text.trim()) return;
    const newTodo: Todo = {
      id: Date.now(),
      text: text.trim(),
      done: false,
      priority,
      dealId: null,
      ts: Date.now()
    };
    setTodos([newTodo, ...todos]);
    logActivity('Task added: ' + text);
    setText('');
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2.5 mb-4">
        <input 
          className="f-inp flex-1" 
          value={text} 
          onChange={e => setText(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && addTodo()} 
          placeholder="Add a task..." 
        />
        <select className="f-inp f-sel w-[120px]" value={priority} onChange={e => setPriority(e.target.value as any)}>
          <option value="high">🔴 High</option>
          <option value="med">🟠 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
        <button className="btn btn-primary" onClick={addTodo}>+ Add Task</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {todos.length ? todos.map(t => (
          <div key={t.id} className={"flex items-center gap-3 bg-[#0e1117] border border-[#1e2530] rounded-lg py-2.5 px-3.5 mb-1.5 transition-opacity group " + (t.done ? "opacity-40" : "")}>
            <div 
              className={"w-4.5 h-4.5 rounded-[5px] border-2 flex items-center justify-center cursor-pointer shrink-0 transition-all " + (t.done ? "bg-[#3a9e6a] border-[#3a9e6a]" : "border-[#323d50]")}
              onClick={() => toggleTodo(t.id)}
            >
              {t.done && <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2"><path d="M1 5l3 3 5-5"/></svg>}
            </div>
            <div className={"flex-1 text-[13.5px] " + (t.done ? "line-through text-[#3d4a5c]" : "text-[#dde2ec]")}>
              {t.text}
              {t.dealName && <span className="text-[10px] text-[#3d4a5c] ml-1">· {t.dealName}</span>}
            </div>
            <span className={"text-[10px] font-bold py-0.5 px-2 rounded-full uppercase tracking-[0.04em] p-" + t.priority}>
              {t.priority}
            </span>
            <button className="bg-transparent border-none text-[#3d4a5c] cursor-pointer text-base leading-none p-0.5 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => deleteTodo(t.id)}>×</button>
          </div>
        )) : (
          <div className="py-12 px-6 text-center text-[#3d4a5c]">
            <div className="text-3xl mb-2.5 opacity-40">✓</div>
            <div className="text-[14px] text-[#7d8ba0] mb-1">All clear!</div>
            <div className="text-[12px]">No tasks pending</div>
          </div>
        )}
      </div>
    </div>
  );
}
