import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Paperclip, Send, Users, Video } from "lucide-react";
import { toast } from "sonner";
import { useHRMS } from "@/lib/hrms-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_app/department-introduction")({
  component: DepartmentIntroduction,
  head: () => ({ meta: [{ title: "Department Introduction — HRMS" }] }),
});

function DepartmentIntroduction() {
  const { state, sendDepartmentIntro } = useHRMS();
  const [batchId, setBatchId] = useState<string>(state.batches[0]?.id ?? "");
  const [subject, setSubject] = useState("Department Introduction — Assignment & Project Briefing");
  const [body, setBody] = useState(
    "Hi Team,\n\nWelcome to the department. Please find attached the assignment and project briefing for your internship. Join the meeting link below for a formal introduction with the team.\n\nRegards,\nHR Team",
  );
  const [meetingLink, setMeetingLink] = useState("https://meet.google.com/");
  const [attachment, setAttachment] = useState<string>("");

  const batch = useMemo(() => state.batches.find((b) => b.id === batchId), [state.batches, batchId]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setAttachment(f.name);
    toast.success(`Attached: ${f.name}`);
  }

  function onSend() {
    if (!batch) return toast.error("Please select a batch");
    if (!meetingLink.trim()) return toast.error("Please provide a meeting link");
    sendDepartmentIntro(batch.id, subject, body, meetingLink, attachment || undefined);
    toast.success(`Department introduction sent to ${batch.students.length} intern(s)`);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Department Introduction</h1>
        <p className="text-sm text-muted-foreground">
          Send assignment & project briefing files plus the department meeting link to batch interns.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" /> Select Batch
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={batchId} onValueChange={setBatchId}>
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
          {batch && (
            <div className="text-xs text-muted-foreground">
              Recipients: {batch.students.length} intern{batch.students.length !== 1 ? "s" : ""}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Introduction Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Assignment & Project Briefing</Label>
            <Textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Paperclip className="h-4 w-4" /> Attachment (Doc / File)
            </Label>
            <Input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip" onChange={onFile} />
            {attachment && (
              <div className="text-xs text-muted-foreground">Attached: {attachment}</div>
            )}
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Video className="h-4 w-4" /> Team Meeting Link
            </Label>
            <Input
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={onSend} disabled={!batch}>
              <Send className="h-4 w-4 mr-2" /> Send to Interns
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
