import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Paperclip, Send, Users, Link2 } from "lucide-react";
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

export const Route = createFileRoute("/_app/interns-training")({
  component: InternsTraining,
  head: () => ({ meta: [{ title: "Interns Training & Link Access — HRMS" }] }),
});

function InternsTraining() {
  const { state, sendInternsTraining } = useHRMS();
  const [batchId, setBatchId] = useState<string>(state.batches[0]?.id ?? "");
  const [subject, setSubject] = useState("Internship Training Course & Source Code Access");
  const [body, setBody] = useState(
    "Hi Team,\n\nPlease find attached the internal training documents for your internship course. Use the source code access link below to clone / download the training project.\n\nRegards,\nHR Team",
  );
  const [sourceCodeLink, setSourceCodeLink] = useState("https://github.com/");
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
    if (!sourceCodeLink.trim()) return toast.error("Please provide a source code access link");
    sendInternsTraining(batch.id, subject, body, sourceCodeLink, attachment || undefined);
    toast.success(`Training & source code access sent to ${batch.students.length} intern(s)`);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Interns Training & Link Access</h1>
        <p className="text-sm text-muted-foreground">
          Share training course internal documents and provide source code access link to batch interns.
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Training & Source Code Access</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Paperclip className="h-4 w-4" /> Training Course Internal Document
            </Label>
            <Input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt" onChange={onFile} />
            {attachment && (
              <div className="text-xs text-muted-foreground">Attached: {attachment}</div>
            )}
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Link2 className="h-4 w-4" /> Source Code Access Link
            </Label>
            <Input
              value={sourceCodeLink}
              onChange={(e) => setSourceCodeLink(e.target.value)}
              placeholder="https://github.com/company/training-repo"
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
