import { ActivityEntry } from "./types";

export function ActivityLogCard({ entries }: { entries: ActivityEntry[] }) {
  return (
    <div className="rounded-xl border border-base bg-surface p-4">
      <div className="mb-3 text-sm font-semibold text-color-base">Recent Activity</div>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex items-start justify-between gap-3 border-t border-base pt-2 first:border-t-0 first:pt-0"
          >
            <div>
              <div className="text-sm text-color-base">{entry.action}</div>
              {entry.detail && <div className="text-xs text-color-muted">{entry.detail}</div>}
            </div>
            <div className="shrink-0 text-xs text-color-muted">{entry.timestamp}</div>
          </li>
        ))}
        {entries.length === 0 && (
          <li className="text-xs text-color-muted">No recent activity.</li>
        )}
      </ul>
    </div>
  );
}
