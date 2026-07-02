import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, Users, Mail, FileText, Plus, FolderOpen } from "lucide-react";
import { useHRMS } from "@/lib/hrms-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Dashboard — HRMS" }] }),
});

function Dashboard() {
  const { state } = useHRMS();
  const totalStudents = state.batches.reduce((sum, b) => sum + b.students.length, 0);
  const offersSent = state.batches.reduce(
    (sum, b) => sum + b.students.filter((s) => s.offerStatus !== "pending").length,
    0,
  );
  const stats = [
    { label: "Active Batches", value: state.batches.length, icon: Briefcase, color: "from-blue-500 to-blue-600" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "from-emerald-500 to-emerald-600" },
    { label: "Emails Sent", value: state.emails.length, icon: Mail, color: "from-amber-500 to-amber-600" },
    { label: "Offers Sent", value: offersSent, icon: FileText, color: "from-fuchsia-500 to-fuchsia-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your internship program</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/templates/$id" params={{ id: state.templates[0]?.id ?? "tpl-offer" }}>
              <FolderOpen className="h-4 w-4 mr-2" /> Templates
            </Link>
          </Button>
          <Button asChild>
            <Link to="/create-batch"><Plus className="h-4 w-4 mr-2" /> Create Batch</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Card
            key={s.label}
            className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 duration-300 animate-in fade-in slide-in-from-bottom-2"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${s.color} text-white grid place-items-center shadow-md`}>
                <s.icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recent Batches</CardTitle></CardHeader>
          <CardContent>
            {state.batches.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No batches yet. <Link to="/create-batch" className="text-primary underline">Create one</Link>.
              </div>
            ) : (
              <ul className="divide-y">
                {state.batches.slice().reverse().slice(0, 5).map((b) => (
                  <li key={b.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{b.name}</div>
                      <div className="text-xs text-muted-foreground">{b.students.length} students · {new Date(b.createdAt).toLocaleDateString()}</div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">{b.duration}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent Emails</CardTitle></CardHeader>
          <CardContent>
            {state.emails.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">No emails sent yet.</div>
            ) : (
              <ul className="divide-y">
                {state.emails.slice().reverse().slice(0, 5).map((e) => (
                  <li key={e.id} className="py-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div className="font-medium text-sm truncate">{e.subject}</div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">{new Date(e.sentAt).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}