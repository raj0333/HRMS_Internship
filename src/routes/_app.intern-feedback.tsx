import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Send, Users, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { useHRMS } from "@/lib/hrms-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_app/intern-feedback")({
  component: InternFeedback,
  head: () => ({ meta: [{ title: "Intern Feedback — HRMS" }] }),
});

function InternFeedback() {
  const { state, sendInternFeedback } = useHRMS();
  const [batchId, setBatchId] = useState<string>(state.batches[0]?.id ?? "");
  const [subject, setSubject] = useState("Internship Feedback & Performance Review");
  const [body, setBody] = useState(
    "Dear Intern,\n\nCongratulations on completing your internship period. Please find your feedback and performance evaluation below.\n\nStrengths:\n- \n\nAreas for improvement:\n- \n\nOverall remarks:\n\nRegards,\nHR Team",
  );
  const [selected, setSelected] = useState<string[]>([]);

  const batch = useMemo(() => state.batches.find((b) => b.id === batchId), [state.batches, batchId]);

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  function toggleAll() {
    if (!batch) return;
    setSelected(selected.length === batch.students.length ? [] : batch.students.map((s) => s.id));
  }

  function onSend() {
    if (!batch) return toast.error("Please select a batch");
    if (selected.length === 0) return toast.error("Select at least one intern");
    sendInternFeedback(batch.id, selected, subject, body);
    toast.success(`Feedback sent to ${selected.length} intern(s)`);
    setSelected([]);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Intern Feedback</h1>
        <p className="text-sm text-muted-foreground">
          After the internship period ends, share individual feedback with interns.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" /> Select Batch
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={batchId} onValueChange={(v) => { setBatchId(v); setSelected([]); }}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a batch" />
            </SelectTrigger>
            <SelectContent>
              {state.batches.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name} — {b.students.length} interns · {b.duration}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {batch && batch.students.length > 0 && (
            <div className="rounded-lg border divide-y">
              <div className="flex items-center gap-3 px-3 py-2 bg-muted/40">
                <Checkbox
                  checked={selected.length === batch.students.length}
                  onCheckedChange={toggleAll}
                  id="all"
                />
                <Label htmlFor="all" className="text-sm font-medium">Select all interns</Label>
              </div>
              {batch.students.map((st) => (
                <div key={st.id} className="flex items-center gap-3 px-3 py-2">
                  <Checkbox
                    checked={selected.includes(st.id)}
                    onCheckedChange={() => toggle(st.id)}
                    id={st.id}
                  />
                  <Label htmlFor={st.id} className="flex-1 text-sm">
                    {st.name} <span className="text-muted-foreground">— {st.email}</span>
                  </Label>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" /> Feedback Message
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Feedback</Label>
            <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={onSend} disabled={!batch || selected.length === 0}>
              <Send className="h-4 w-4 mr-2" /> Send Feedback
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
