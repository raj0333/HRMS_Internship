import type { ReactNode } from "react";
import { useTheme } from "@/lib/hrms-store";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-primary/10 via-background to-accent/40 flex items-center justify-center p-4 animate-in fade-in duration-500">
      <div className="absolute top-4 right-4">
        <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
      <div className="w-full max-w-md bg-card border rounded-2xl shadow-2xl p-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3 mb-6">
          <img src="/logo.png" alt="HRMS Portal" className="h-11 w-11 rounded-lg object-contain" />
          <div>
            <div className="font-bold text-lg leading-tight">HRMS Portal</div>
            <div className="text-xs text-muted-foreground">Internship Management</div>
          </div>
        </div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1 mb-6">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}