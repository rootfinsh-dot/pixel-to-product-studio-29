import { Link, useNavigate } from "@tanstack/react-router";
import { Sparkles, LogOut, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export function AppHeader({ children }: { children?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-50 flex items-center gap-3 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl px-6 py-4 shadow-2xl">
      <Link to="/projects" className="flex items-center gap-3 group">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-2">
            Pixel to Product{" "}
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
              v29 Pro
            </span>
          </div>
          <div className="text-xs tracking-wider text-slate-400 font-medium">
            Studio d'IA & Génération de Produits
          </div>
        </div>
      </Link>
      <div className="ml-auto flex items-center gap-3">
        {children}
        <Button
          asChild
          variant="default"
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 rounded-xl font-medium transition-all duration-300"
        >
          <Link to="/pricing">
            <Layers className="w-4 h-4 mr-1.5" /> Tarifs & Abonnements
          </Link>
        </Button>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate({ to: "/auth" });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300"
        >
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Déconnexion</span>
        </button>
      </div>
    </header>
  );
}
