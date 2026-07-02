import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileText, ShieldCheck, Save, Download, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useHRMS } from "@/lib/hrms-store";

export const Route = createFileRoute("/_app/templates/$id")({
  component: TemplatePage,
});

function TemplatePage() {
  const { id } = Route.useParams();
  const { state, updateTemplate } = useHRMS();
  const tpl = state.templates.find((t) => t.id === id);
  const [body, setBody] = useState(tpl?.body ?? "");

  useEffect(() => { setBody(tpl?.body ?? ""); }, [tpl?.id]);

  if (!tpl) {
    return (
      <Card>
        <CardHeader><CardTitle>Template not found</CardTitle></CardHeader>
        <CardContent>
          <Button asChild variant="outline"><Link to="/dashboard"><ArrowLeft className="h-4 w-4 mr-2" /> Back</Link></Button>
        </CardContent>
      </Card>
    );
  }

  function downloadAs(ext: "pdf" | "doc") {
    const blob = new Blob([body], { type: ext === "pdf" ? "application/pdf" : "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tpl!.name}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${ext.toUpperCase()}`);
  }

  const Icon = tpl.kind === "nda" ? ShieldCheck : FileText;

  return (
    <div className="space-y-4 max-w-4xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center">
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl md:text-2xl font-bold truncate">{tpl.name}</h1>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="uppercase">.{tpl.ext}</Badge>
            <span>Updated {new Date(tpl.updatedAt).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit template</CardTitle>
          <CardDescription>
            Placeholders: {"{{studentName}} {{companyName}} {{role}} {{startDate}} {{duration}} {{stipend}} {{date}}"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={18} className="font-mono text-sm" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => { updateTemplate(tpl.id, body); toast.success("Template saved"); }}>
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
            <Button variant="outline" onClick={() => downloadAs("pdf")}><Download className="h-4 w-4 mr-2" /> Download PDF</Button>
            <Button variant="outline" onClick={() => downloadAs("doc")}><Download className="h-4 w-4 mr-2" /> Download DOC</Button>
            <Button asChild variant="ghost" className="ml-auto">
              <Link to="/create-batch">Use in a Batch →</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}