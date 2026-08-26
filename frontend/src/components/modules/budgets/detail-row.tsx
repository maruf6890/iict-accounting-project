interface DetailRowProps {
  label: string;
  value: string;
  strong?: boolean;
}

export function DetailRow({ label, value, strong }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <dt className="text-color-muted">{label}</dt>
      <dd className={strong ? "font-semibold text-color-base" : "text-color-base"}>
        {value}
      </dd>
    </div>
  );
}
