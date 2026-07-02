import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Menu, Moon, Sun, LogOut, Upload, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useHRMS, useTheme } from "@/lib/hrms-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app")({ component: AppLayout });

function AppLayout() {
  const { currentUser, logout, setLogo, state } = useHRMS();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; message: string; time: string; unread: boolean }[] = [];

    state.batches.forEach((batch) => {
      const pendingOffers = batch.students.filter((s) => s.offerStatus === "pending").length;
      if (pendingOffers > 0) {
        items.push({
          id: `offer-${batch.id}`,
          title: "Pending offer letters",
          message: `${pendingOffers} student${pendingOffers > 1 ? "s" : ""} in "${batch.name}" need offer letters.`,
          time: "Just now",
          unread: true,
        });
      }

      const pendingPolicies = batch.students.filter((s) => s.policyStatus === "pending").length;
      if (pendingPolicies > 0) {
        items.push({
          id: `policy-${batch.id}`,
          title: "Policy reminders",
          message: `${pendingPolicies} student${pendingPolicies > 1 ? "s" : ""} in "${batch.name}" have pending policy status.`,
          time: "Just now",
          unread: true,
        });
      }
    });

    if (state.emails.length > 0) {
      const latest = state.emails[state.emails.length - 1];
      items.push({
        id: `email-${latest.id}`,
        title: "Email sent",
        message: `"${latest.subject}" was sent to ${latest.to}.`,
        time: new Date(latest.sentAt).toLocaleString(),
        unread: false,
      });
    }

    if (items.length === 0) {
      return [
        {
          id: "welcome",
          title: "Welcome to HRMS",
          message: "Your internship panel is ready. Create your first batch to get started.",
          time: "2 min ago",
          unread: true,
        },
        {
          id: "templates",
          title: "Templates available",
          message: "Offer letter templates are ready under Internship Module.",
          time: "1 hour ago",
          unread: false,
        },
      ];
    }

    return items;
  }, [state.batches, state.emails]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (!currentUser) navigate({ to: "/login" });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogo(reader.result as string);
      toast.success("Logo updated");
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      <AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 md:ml-72">
        <header className="sticky top-0 z-20 h-16 bg-card/80 backdrop-blur border-b flex items-center px-4 gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">Welcome back</div>
            <div className="font-semibold truncate">{currentUser.name}</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onLogoChange} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-primary/10 data-[state=open]:text-primary"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
              <DropdownMenuLabel className="flex items-center justify-between px-4 py-3 border-b font-semibold">
                Notifications
                {unreadCount > 0 && (
                  <span className="text-xs font-normal text-primary">{unreadCount} new</span>
                )}
              </DropdownMenuLabel>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className={cn(
                      "flex cursor-default flex-col items-start gap-1 rounded-none px-4 py-3 focus:bg-accent hover:bg-accent",
                      notification.unread && "bg-primary/5 hover:bg-primary/10 focus:bg-primary/10",
                    )}
                    onSelect={(e) => e.preventDefault()}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-none">{notification.title}</span>
                      {notification.unread && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{notification.message}</p>
                    <span className="text-[10px] text-muted-foreground">{notification.time}</span>
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                {state.logo ? (
                  <img src={state.logo} alt="me" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <UserCircle2 className="h-6 w-6" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="text-sm">{currentUser.name}</div>
                <div className="text-xs text-muted-foreground">{currentUser.email}</div>
                <div className="text-[10px] uppercase mt-1 text-primary">{currentUser.role.replace("_", " ")}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" /> Upload logo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  logout();
                  navigate({ to: "/login" });
                  toast.success("Signed out");
                }}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="h-4 w-4 mr-2" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 p-4 md:p-6 animate-in fade-in duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
}