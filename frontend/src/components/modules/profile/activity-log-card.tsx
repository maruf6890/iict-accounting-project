import { ActivityEntry } from "./types";

const formatWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function ActivityLogCard({ entries, loading }: { entries: ActivityEntry[]; loading?: boolean }) {
  return (
    <div className="rounded-xl border border-base bg-surface p-4">
      <div className="mb-3 text-sm font-semibold text-color-base">Recent Activity</div>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex items-start justify-between gap-3 border-t border-base pt-2 first:border-t-0 first:pt-0"
          >
            <div className="min-w-0">
              <div className="text-sm text-color-base">{entry.action}</div>
              {entry.detail && <div className="truncate text-xs text-color-muted">{entry.detail}</div>}
            </div>
            <div className="shrink-0 text-xs text-color-muted">{formatWhen(entry.createdAt)}</div>
          </li>
        ))}
        {entries.length === 0 && (
          <li className="text-xs text-color-muted">{loading ? "Loading…" : "No recent activity."}</li>
        )}
      </ul>
    </div>
  );
}
