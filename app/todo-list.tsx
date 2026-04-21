"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";

type Todo = {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
};

export default function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const supabase = createClient();

  async function addTodo() {
    const title = input.trim();
    if (!title) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("todos")
      .insert({ title, user_id: user.id })
      .select()
      .single();

    if (!error && data) {
      setTodos((prev) => [data, ...prev]);
      setInput("");
    }
  }

  function toggleTodo(id: string, current: boolean) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_completed: !current } : t))
    );

    startTransition(async () => {
      const { error } = await supabase
        .from("todos")
        .update({ is_completed: !current })
        .eq("id", id);

      if (error) {
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? { ...t, is_completed: current } : t))
        );
      }
    });
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));

    startTransition(async () => {
      const { error } = await supabase.from("todos").delete().eq("id", id);

      if (error) {
        setTodos((prev) => {
          const original = initialTodos.find((t) => t.id === id);
          return original ? [...prev, original] : prev;
        });
      }
    });
  }

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-10">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
        {/* 入力エリア */}
        <div className="p-5 border-b border-zinc-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="新しい TODO を入力..."
              className="flex-1 bg-zinc-800 border border-zinc-700 text-white text-sm rounded-lg px-4 py-2.5 outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-600"
            />
            <button
              onClick={addTodo}
              disabled={!input.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors whitespace-nowrap"
            >
              追加
            </button>
          </div>
        </div>

        {/* TODO リスト */}
        <ul className="divide-y divide-zinc-800">
          {todos.length === 0 && (
            <li className="py-12 text-center text-zinc-600 text-sm">
              TODO がありません
            </li>
          )}
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center gap-3 px-5 py-3.5 group hover:bg-zinc-800/40 transition-colors"
            >
              <input
                type="checkbox"
                checked={todo.is_completed}
                onChange={() => toggleTodo(todo.id, todo.is_completed)}
                className="w-4 h-4 accent-indigo-500 cursor-pointer flex-shrink-0"
              />
              <span
                className={`flex-1 text-sm leading-relaxed ${
                  todo.is_completed
                    ? "line-through text-zinc-600"
                    : "text-zinc-200"
                }`}
              >
                {todo.title}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all text-xs px-2 py-1 rounded"
                aria-label="削除"
              >
                削除
              </button>
            </li>
          ))}
        </ul>

        {/* フッター */}
        {todos.length > 0 && (
          <div className="px-5 py-3 border-t border-zinc-800 text-xs text-zinc-600">
            {todos.filter((t) => t.is_completed).length} / {todos.length} 件完了
          </div>
        )}
      </div>
    </div>
  );
}
