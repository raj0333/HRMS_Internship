import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Mail,
  MailCheck,
  Users,
  FileUp,
  UserPlus,
  Trash2,
  ShieldCheck,
  FileText,
  Send,
  CheckCircle2,
  Circle,
  RefreshCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useHRMS, type Batch, type Student } from "@/lib/hrms-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/create-batch")({
  component: CreateBatchPage,
  head: () => ({ meta: [{ title: "Create Batch — HRMS" }] }),
});

type Step = 1 | 2 | 3 | 4 | 5;

function CreateBatchPage() {
  const {
    state,
    createBatch,
    addStudents,
    removeStudent,
    sendConfirmationEmail,
    simulateReply,
    sendPolicy,
    markPolicyAccepted,
    sendOfferAndNDA,
  } = useHRMS();

  const [step, setStep] = useState<Step>(1);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const activeBatch = useMemo(
    () => state.batches.find((b) => b.id === activeBatchId) ?? null,
    [state.batches, activeBatchId],
  );

  const steps = [
    { n: 1, label: "Confirmation Email", icon: Mail },
    { n: 2, label: "Create Batch", icon: Users },
    { n: 3, label: "Students", icon: UserPlus },
    { n: 4, label: "Policy", icon: ShieldCheck },
    { n: 5, label: "Offer & NDA", icon: FileText },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Create Batch</h1>
        <p className="text-sm text-muted-foreground">
          Complete each step to onboard a new internship batch.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center gap-2">
            <button
              onClick={() => setStep(s.n as Step)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-full text-sm border transition-all whitespace-nowrap hover:scale-[1.02]",
                step === s.n
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : step > s.n
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-card text-muted-foreground",
              )}
            >
              {step > s.n ? <CheckCircle2 className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              <span>{s.n}. {s.label}</span>
            </button>
            {i < steps.length - 1 && <div className="w-6 h-px bg-border" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <StepConfirmation
          activeBatch={activeBatch}
          onSent={() => setStep(2)}
          sendConfirmationEmail={sendConfirmationEmail}
          simulateReply={simulateReply}
          batches={state.batches}
          setActiveBatchId={setActiveBatchId}
        />
      )}

      {step === 2 && (
        <StepCreate
          onCreated={(id) => { setActiveBatchId(id); setStep(3); }}
          createBatch={createBatch}
        />
      )}

      {step === 3 && (
        <StepStudents
          batch={activeBatch}
          batches={state.batches}
          setActiveBatchId={setActiveBatchId}
          addStudents={addStudents}
          removeStudent={removeStudent}
          onNext={() => setStep(4)}
        />
      )}

      {step === 4 && (
        <StepPolicy
          batch={activeBatch}
          batches={state.batches}
          setActiveBatchId={setActiveBatchId}
          sendPolicy={sendPolicy}
          markPolicyAccepted={markPolicyAccepted}
          onNext={() => setStep(5)}
        />
      )}

      {step === 5 && (
        <StepOffer
          batch={activeBatch}
          batches={state.batches}
          setActiveBatchId={setActiveBatchId}
          sendOfferAndNDA={sendOfferAndNDA}
        />
      )}
    </div>
  );
}

function BatchPicker({
  batches,
  value,
  onChange,
}: {
  batches: Batch[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  if (batches.length === 0) return null;
  return (
    <div className="space-y-2">
      <Label>Active batch</Label>
      <Select value={value ?? undefined} onValueChange={onChange}>
        <SelectTrigger><SelectValue placeholder="Select a batch" /></SelectTrigger>
        <SelectContent>
          {batches.map((b) => (
            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/* ---------------- Step 1 ---------------- */
function StepConfirmation({
  activeBatch,
  batches,
  setActiveBatchId,
  sendConfirmationEmail,
  simulateReply,
  onSent,
}: {
  activeBatch: Batch | null;
  batches: Batch[];
  setActiveBatchId: (id: string) => void;
  sendConfirmationEmail: (id: string, s: string, b: string) => void;
  simulateReply: (id: string) => void;
  onSent: () => void;
}) {
  const [subject, setSubject] = useState("Internship Confirmation Required");
  const [body, setBody] = useState(
    "Dear Student,\n\nWe are excited to consider you for an internship opportunity with us. Please reply to this email to confirm your interest.\n\nRegards,\nHR Team",
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5" /> HR Confirmation Email</CardTitle>
          <CardDescription>Send to prospective students to collect interest replies before creating a batch.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <BatchPicker batches={batches} value={activeBatch?.id ?? null} onChange={setActiveBatchId} />
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Body</Label>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                if (!activeBatch) { toast.info("Create a batch first, or continue to next step."); onSent(); return; }
                sendConfirmationEmail(activeBatch.id, subject, body);
                toast.success("Confirmation email sent");
              }}
              disabled={!activeBatch}
            >
              <Send className="h-4 w-4 mr-2" /> Send Confirmation
            </Button>
            <Button variant="outline" onClick={onSent}>Continue to Create Batch</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MailCheck className="h-5 w-5" /> Student Replies</CardTitle>
          <CardDescription>Simulated inbox — replies from students who confirmed interest.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {!activeBatch ? (
            <div className="text-sm text-muted-foreground">Select or create a batch to view replies.</div>
          ) : (
            <>
              <div className="rounded-lg bg-muted/50 p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Confirmed replies</div>
                  <div className="text-3xl font-bold">{activeBatch.confirmationReplies}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => { simulateReply(activeBatch.id); toast.success("Reply received"); }}>
                  <RefreshCcw className="h-4 w-4 mr-2" /> Simulate Reply
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Status: {activeBatch.confirmationSent ? "Email sent ✅" : "Email not sent yet"}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------- Step 2 ---------------- */
function StepCreate({
  onCreated,
  createBatch,
}: {
  onCreated: (id: string) => void;
  createBatch: ReturnType<typeof useHRMS>["createBatch"];
}) {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState("3 Months");

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2 duration-300 max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Batch Details</CardTitle>
        <CardDescription>Give the batch a name and schedule.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Batch name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer Interns 2026" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Start date</Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Duration</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["1 Month", "2 Months", "3 Months", "6 Months"].map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button
          onClick={() => {
            if (!name || !startDate) { toast.error("Fill all fields"); return; }
            const b = createBatch({ name, startDate, duration });
            toast.success("Batch created");
            onCreated(b.id);
          }}
        >
          Create Batch
        </Button>
      </CardContent>
    </Card>
  );
}

/* ---------------- Step 3 ---------------- */
function StepStudents({
  batch,
  batches,
  setActiveBatchId,
  addStudents,
  removeStudent,
  onNext,
}: {
  batch: Batch | null;
  batches: Batch[];
  setActiveBatchId: (id: string) => void;
  addStudents: ReturnType<typeof useHRMS>["addStudents"];
  removeStudent: ReturnType<typeof useHRMS>["removeStudent"];
  onNext: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [manualOpen, setManualOpen] = useState(false);

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    if (!batch) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      // CSV: name,email,phone,college,role  (skip header if present)
      const rows = lines[0]?.toLowerCase().includes("email") ? lines.slice(1) : lines;
      const students = rows.map((line) => {
        const [name = "", email = "", phone = "", college = "", role = "Intern"] = line.split(",").map((s) => s.trim());
        return { name, email, phone, college, role };
      }).filter((s) => s.email);
      addStudents(batch.id, students);
      toast.success(`${students.length} student(s) imported`);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  if (!batch) return <SelectBatchNotice batches={batches} setActiveBatchId={setActiveBatchId} />;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>{batch.name} — Students</CardTitle>
            <CardDescription>Import a CSV sheet or add students manually.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={handleImport} />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <FileUp className="h-4 w-4 mr-2" /> Import Sheet (CSV)
            </Button>
            <Button onClick={() => setManualOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" /> Add Manually
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="list">
            <TabsList>
              <TabsTrigger value="list">All Students ({batch.students.length})</TabsTrigger>
              <TabsTrigger value="help">CSV Format</TabsTrigger>
            </TabsList>
            <TabsContent value="list" className="mt-4">
              {batch.students.length === 0 ? (
                <div className="text-center py-10 text-sm text-muted-foreground">
                  No students yet. Import a sheet or add manually.
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>College</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {batch.students.map((s) => (
                        <TableRow key={s.id} className="hover:bg-muted/50 transition-colors">
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell>{s.email}</TableCell>
                          <TableCell>{s.phone}</TableCell>
                          <TableCell>{s.college}</TableCell>
                          <TableCell>{s.role}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" onClick={() => removeStudent(batch.id, s.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
            <TabsContent value="help" className="mt-4">
              <div className="rounded-md bg-muted/50 p-4 text-sm space-y-2">
                <div className="font-medium">CSV columns (header optional):</div>
                <code className="block bg-background p-2 rounded">name,email,phone,college,role</code>
                <div className="text-xs text-muted-foreground">Example: Ravi Kumar,ravi@x.com,9999999999,IIT Delhi,Frontend Intern</div>
              </div>
            </TabsContent>
          </Tabs>
          <div className="mt-4 flex justify-end">
            <Button onClick={onNext} disabled={batch.students.length === 0}>Continue to Policy</Button>
          </div>
        </CardContent>
      </Card>

      <ManualStudentDialog
        open={manualOpen}
        onOpenChange={setManualOpen}
        onAdd={(s) => addStudents(batch.id, [s])}
      />
    </div>
  );
}

function ManualStudentDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (s: Omit<Student, "id" | "policyStatus" | "offerStatus">) => void;
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", college: "", role: "Intern" });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Student</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {(["name", "email", "phone", "college", "role"] as const).map((k) => (
            <div key={k} className="space-y-1.5">
              <Label className="capitalize">{k}</Label>
              <Input
                type={k === "email" ? "email" : "text"}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={() => {
              if (!form.name || !form.email) { toast.error("Name and email required"); return; }
              onAdd(form);
              toast.success("Student added");
              setForm({ name: "", email: "", phone: "", college: "", role: "Intern" });
              onOpenChange(false);
            }}
          >
            Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Step 4 ---------------- */
function StepPolicy({
  batch,
  batches,
  setActiveBatchId,
  sendPolicy,
  markPolicyAccepted,
  onNext,
}: {
  batch: Batch | null;
  batches: Batch[];
  setActiveBatchId: (id: string) => void;
  sendPolicy: ReturnType<typeof useHRMS>["sendPolicy"];
  markPolicyAccepted: ReturnType<typeof useHRMS>["markPolicyAccepted"];
  onNext: () => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  if (!batch) return <SelectBatchNotice batches={batches} setActiveBatchId={setActiveBatchId} />;

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  const allSelected = batch.students.length > 0 && selected.length === batch.students.length;

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Send Internship Agreement Policy</CardTitle>
        <CardDescription>
          The policy PDF from your Offer Letter Templates folder will be attached.
          Students confirm via email; mark them accepted here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {batch.students.length === 0 ? (
          <div className="text-sm text-muted-foreground">Add students first.</div>
        ) : (
          <>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={(v) => setSelected(v ? batch.students.map((s) => s.id) : [])}
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Policy Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batch.students.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <Checkbox checked={selected.includes(s.id)} onCheckedChange={() => toggle(s.id)} />
                      </TableCell>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.email}</TableCell>
                      <TableCell><StatusBadge status={s.policyStatus} /></TableCell>
                      <TableCell className="text-right">
                        {s.policyStatus === "sent" && (
                          <Button size="sm" variant="outline" onClick={() => { markPolicyAccepted(batch.id, s.id); toast.success("Marked accepted"); }}>
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Mark Accepted
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <Button
                variant="outline"
                disabled={selected.length === 0}
                onClick={() => { sendPolicy(batch.id, selected); toast.success(`Policy sent to ${selected.length} student(s)`); setSelected([]); }}
              >
                <Send className="h-4 w-4 mr-2" /> Send Policy ({selected.length})
              </Button>
              <Button onClick={onNext}>Continue to Offer & NDA</Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Step 5 ---------------- */
function StepOffer({
  batch,
  batches,
  setActiveBatchId,
  sendOfferAndNDA,
}: {
  batch: Batch | null;
  batches: Batch[];
  setActiveBatchId: (id: string) => void;
  sendOfferAndNDA: ReturnType<typeof useHRMS>["sendOfferAndNDA"];
}) {
  const { state } = useHRMS();
  const offerTemplate = state.templates.find((t) => t.kind === "offer");
  const ndaTemplate = state.templates.find((t) => t.kind === "nda");

  const [companyName, setCompanyName] = useState("Acme Corp");
  const [stipend, setStipend] = useState("₹10,000/month");
  const [selected, setSelected] = useState<string[]>([]);
  const [offerBody, setOfferBody] = useState(offerTemplate?.body ?? "");
  const [ndaBody, setNdaBody] = useState(ndaTemplate?.body ?? "");

  if (!batch) return <SelectBatchNotice batches={batches} setActiveBatchId={setActiveBatchId} />;

  function renderFor(body: string, s: Student) {
    return body
      .replaceAll("{{studentName}}", s.name)
      .replaceAll("{{companyName}}", companyName)
      .replaceAll("{{role}}", s.role || "Intern")
      .replaceAll("{{startDate}}", batch!.startDate)
      .replaceAll("{{duration}}", batch!.duration)
      .replaceAll("{{stipend}}", stipend)
      .replaceAll("{{date}}", new Date().toLocaleDateString());
  }

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  const eligible = batch.students.filter((s) => s.policyStatus === "accepted");

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Edit Offer & NDA Templates</CardTitle>
          <CardDescription>Placeholders: {"{{studentName}} {{companyName}} {{role}} {{startDate}} {{duration}} {{stipend}} {{date}}"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Company name</Label>
              <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Stipend</Label>
              <Input value={stipend} onChange={(e) => setStipend(e.target.value)} />
            </div>
          </div>
          <Tabs defaultValue="offer">
            <TabsList>
              <TabsTrigger value="offer">Offer Letter</TabsTrigger>
              <TabsTrigger value="nda">NDA</TabsTrigger>
            </TabsList>
            <TabsContent value="offer" className="mt-4 space-y-2">
              <Label>Body</Label>
              <Textarea rows={10} value={offerBody} onChange={(e) => setOfferBody(e.target.value)} />
            </TabsContent>
            <TabsContent value="nda" className="mt-4 space-y-2">
              <Label>Body</Label>
              <Textarea rows={10} value={ndaBody} onChange={(e) => setNdaBody(e.target.value)} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assign to Students</CardTitle>
          <CardDescription>Only students who accepted the policy are shown.</CardDescription>
        </CardHeader>
        <CardContent>
          {eligible.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-6">
              No students have accepted the policy yet. Go back to step 4.
            </div>
          ) : (
            <>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          checked={selected.length === eligible.length}
                          onCheckedChange={(v) => setSelected(v ? eligible.map((s) => s.id) : [])}
                        />
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Offer Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eligible.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell><Checkbox checked={selected.includes(s.id)} onCheckedChange={() => toggle(s.id)} /></TableCell>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell><StatusBadge status={s.offerStatus} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-end mt-4">
                <Button
                  disabled={selected.length === 0}
                  onClick={() => {
                    // For simplicity we send once, using the first selected student's rendering as sample body
                    const first = eligible.find((s) => selected.includes(s.id))!;
                    sendOfferAndNDA(batch.id, selected, renderFor(offerBody, first), renderFor(ndaBody, first));
                    toast.success(`Offer & NDA sent to ${selected.length} student(s)`);
                    setSelected([]);
                  }}
                >
                  <Send className="h-4 w-4 mr-2" /> Send Offer & NDA
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-muted text-muted-foreground",
    sent: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    accepted: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    signed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  };
  return <Badge className={cn("capitalize", map[status])} variant="secondary">{status}</Badge>;
}

function SelectBatchNotice({
  batches,
  setActiveBatchId,
}: {
  batches: Batch[];
  setActiveBatchId: (id: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Circle className="h-5 w-5" /> Select a batch</CardTitle>
        <CardDescription>Create or choose a batch to continue.</CardDescription>
      </CardHeader>
      <CardContent>
        <BatchPicker batches={batches} value={null} onChange={setActiveBatchId} />
      </CardContent>
    </Card>
  );
}