import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useHRMS, type Role } from "@/lib/hrms-store";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { login, currentUser } = useHRMS();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("hr");

  useEffect(() => {
    if (currentUser) navigate({ to: "/dashboard" });
  }, [currentUser, navigate]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = login(email, password, role);
    if (res.ok) {
      toast.success(res.message);
      navigate({ to: "/dashboard" });
    } else {
      toast.error(res.message);
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Access the HRMS admin panel">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Login as</Label>
          <Select value={role} onValueChange={(v) => setRole(v as Role)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="super_admin">Super Admin</SelectItem>
              <SelectItem value="hr">HR</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full transition-transform hover:scale-[1.02]">Sign in</Button>
        <p className="text-sm text-center text-muted-foreground">
          New here? <Link to="/signup" className="text-primary hover:underline">Create account</Link>
        </p>
        <div className="rounded-md bg-muted/60 p-3 text-xs text-muted-foreground">
          <div className="font-medium mb-1">Demo credentials</div>
          <div>Super Admin — super@hrms.com / admin123</div>
          <div>HR — hr@hrms.com / hr123</div>
        </div>
      </form>
    </AuthShell>
  );
}