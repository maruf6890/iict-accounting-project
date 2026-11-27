import { FileQuestion } from "lucide-react";
import { StatusScreen } from "@/components/system/status-screen";

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      icon={<FileQuestion className="h-6 w-6 text-muted-foreground" />}
      title="Page not found"
      description="The page you're looking for doesn't exist or may have been moved."
      primaryAction={{ label: "Back to dashboard", href: "/" }}
      secondaryAction={{ label: "Sign in", href: "/login" }}
    />
  );
}
