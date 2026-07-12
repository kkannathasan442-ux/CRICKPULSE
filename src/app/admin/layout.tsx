import Link from "next/link";
import { Users, Trophy, Home, Activity } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/auth/logout-button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the user's profile to verify the 'admin' role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect('/unauthorized');
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-3.5rem)]">
      {/* Sidebar for desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-slate-950 p-4 shrink-0">
        <nav className="flex flex-col gap-2 flex-1">
          <Link href="/admin" className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-900 text-slate-300 hover:text-white transition-colors">
            <Home className="h-5 w-5" />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link href="/admin/tournaments" className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-900 text-slate-300 hover:text-white transition-colors">
            <Trophy className="h-5 w-5" />
            <span className="font-medium">Tournaments</span>
          </Link>
          <Link href="/admin/teams" className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-900 text-slate-300 hover:text-white transition-colors">
            <Users className="h-5 w-5" />
            <span className="font-medium">Teams</span>
          </Link>
          <Link href="/admin/matches" className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-slate-900 text-slate-300 hover:text-white transition-colors">
            <Activity className="h-5 w-5" />
            <span className="font-medium">Matches</span>
          </Link>
        </nav>
        
        <div className="mt-auto border-t border-slate-800 pt-4">
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile Admin Nav (Secondary) */}
      <div className="md:hidden flex flex-col border-b border-slate-800 bg-slate-950 p-2 gap-2">
        <div className="flex overflow-x-auto gap-2 hide-scrollbar pb-2">
           <Link href="/admin" className="flex-shrink-0 px-4 py-2 rounded-full bg-slate-900 text-sm font-medium border border-slate-800">Overview</Link>
           <Link href="/admin/tournaments" className="flex-shrink-0 px-4 py-2 rounded-full bg-slate-900 text-sm font-medium border border-slate-800">Tournaments</Link>
           <Link href="/admin/teams" className="flex-shrink-0 px-4 py-2 rounded-full bg-slate-900 text-sm font-medium border border-slate-800">Teams</Link>
           <Link href="/admin/matches" className="flex-shrink-0 px-4 py-2 rounded-full bg-slate-900 text-sm font-medium border border-slate-800">Matches</Link>
        </div>
        <div className="pt-2 border-t border-slate-800/50">
          <LogoutButton />
        </div>
      </div>

      <main className="flex-1 p-4 md:p-8 bg-slate-950">
        {children}
      </main>
    </div>
  );
}
