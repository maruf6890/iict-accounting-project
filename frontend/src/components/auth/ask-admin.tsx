import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";

/** For account features that aren't built yet: tells the visitor what to do instead. */
export function AskAdmin({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <AuthCard
      title={title}
      subtitle={subtitle}
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <p className="text-sm text-ink">
        Ask an administrator to set a new password for you from User Accounts. After you sign in, you can change it
        yourself on your Profile page.
      </p>
    </AuthCard>
  );
}
