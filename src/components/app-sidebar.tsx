import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  FileText,
  ShieldCheck,
  Plus,
  X,
  CalendarClock,
  Building2,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useHRMS } from "@/lib/hrms-store";

export function AppSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useHRMS();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const [internshipModuleOpen, setInternshipModuleOpen] = useState(false);
  const [internOpen, setInternOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);

  const isActive = (p: string) => pathname === p;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed z-40 inset-y-0 left-0 h-svh w-72 bg-card border-r flex flex-col transition-transform duration-300 ease-out md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b">
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <img src="/logo.png" alt="HRMS Portal" className="h-9 w-9 rounded-lg object-contain" />
            <div>
              <div className="font-bold text-sm">HRMS Portal</div>
              <div className="text-[10px] text-muted-foreground">Internship Panel</div>
            </div>
          </Link>
          <button className="md:hidden text-muted-foreground hover:text-foreground" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1 text-sm">
          <Link
            to="/dashboard"
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 hover:bg-accent hover:translate-x-1",
              isActive("/dashboard") && "bg-primary text-primary-foreground hover:bg-primary hover:translate-x-0",
            )}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>

          {/* Internship Module */}
          <button
            onClick={() => setInternshipModuleOpen((v) => !v)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors"
          >
            <GraduationCap className="h-4 w-4" />
            <span className="flex-1 text-left font-medium">Internship Module</span>
            {internshipModuleOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
          <div
            className={cn(
              "grid transition-all duration-300 ease-out",
              internshipModuleOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="overflow-hidden">
              <div className="pl-4 space-y-1 py-1">
                {/* Internship Management */}
                <button
                  onClick={() => setInternOpen((v) => !v)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors"
                >
                  <Briefcase className="h-4 w-4" />
                  <span className="flex-1 text-left font-medium">Internship Management</span>
                  {internOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    internOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pl-8 space-y-1 py-1">
                      <Link
                        to="/create-batch"
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-accent hover:translate-x-1",
                          isActive("/create-batch") && "bg-primary/10 text-primary font-medium",
                        )}
                      >
                        <Plus className="h-3.5 w-3.5" /> Create Batch
                      </Link>
                      <Link
                        to="/department-introduction"
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-accent hover:translate-x-1",
                          isActive("/department-introduction") && "bg-primary/10 text-primary font-medium",
                        )}
                      >
                        <Building2 className="h-3.5 w-3.5" /> Department Introduction
                      </Link>
                      <Link
                        to="/interns-training"
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-accent hover:translate-x-1",
                          isActive("/interns-training") && "bg-primary/10 text-primary font-medium",
                        )}
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Interns Training & Link Access
                      </Link>
                      <Link
                        to="/intern-feedback"
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-accent hover:translate-x-1",
                          isActive("/intern-feedback") && "bg-primary/10 text-primary font-medium",
                        )}
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Intern Feedback
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Offer Letter Templates */}
                <button
                  onClick={() => setTemplatesOpen((v) => !v)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span className="flex-1 text-left font-medium">Offer Letter Templates</span>
                  {templatesOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    templatesOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pl-8 space-y-1 py-1">
                      {state.templates.map((t) => (
                        <Link
                          key={t.id}
                          to="/templates/$id"
                          params={{ id: t.id }}
                          onClick={onClose}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-accent hover:translate-x-1",
                            pathname === `/templates/${t.id}` && "bg-primary/10 text-primary font-medium",
                          )}
                        >
                          {t.kind === "nda" ? (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" />
                          )}
                          <span className="truncate">{t.name}</span>
                          <span className="ml-auto text-[10px] uppercase text-muted-foreground">.{t.ext}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t text-xs text-muted-foreground">
          v1.0 · HRMS Internship
        </div>
      </aside>
    </>
  );
}
