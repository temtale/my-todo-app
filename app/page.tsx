import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";
import TodoList from "./todo-list";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: todos } = await supabase
    .from("todos")
    .select("id, title, is_completed, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-white font-semibold text-lg">My TODO App</h1>
        <div className="flex items-center gap-4">
          <span className="text-zinc-400 text-sm hidden sm:block">{user!.email}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="flex-1">
        <TodoList initialTodos={todos ?? []} />
      </main>
    </div>
  );
}
