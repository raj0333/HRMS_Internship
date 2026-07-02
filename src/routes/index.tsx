import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useHRMS } from "@/lib/hrms-store";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { currentUser } = useHRMS();
  return <Navigate to={currentUser ? "/dashboard" : "/login"} />;
}
