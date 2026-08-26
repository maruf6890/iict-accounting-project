"use client";

export type ProfileTabKey = "profile" | "security" | "access";

interface ProfileTabsProps {
  tab: ProfileTabKey;
  onChange: (tab: ProfileTabKey) => void;
}

const TABS: { key: ProfileTabKey; label: string }[] = [
  { key: "profile", label: "Profile" },
  { key: "security", label: "Security" },
  { key: "access", label: "Access & Activity" },
];

export function ProfileTabs({ tab, onChange }: ProfileTabsProps) {
  return (
    <div className="mb-4 flex gap-1 border-b border-base">
      {TABS.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={`px-3 py-2 text-sm font-medium ${
            tab === t.key
              ? "border-b-2 border-foreground text-color-base"
              : "text-color-muted hover:text-color-base"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
