import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHRMS } from "@/lib/hrms-store";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPage });

function ForgotPage() {
  const { forgotPassword } = useHRMS();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = forgotPassword(email, newPassword);
    if (res.ok) {
      toast.success(res.message);
      navigate({ to: "/login" });
    } else {
      toast.error(res.message);
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="Enter your email and choose a new password">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="np">New password</Label>
          <Input id="np" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
        </div>
        <Button type="submit" className="w-full transition-transform hover:scale-[1.02]">Reset password</Button>
        <p className="text-sm text-center text-muted-foreground">
          Back to <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}