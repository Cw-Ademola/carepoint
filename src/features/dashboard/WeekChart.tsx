type Props = { data: { label: string; count: number }[] };

export function WeekChart({ data }: Props) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <h2 className="mb-4 font-bold">Visits this week</h2>
      <ul className="space-y-2">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-3 text-sm">
            <span className="w-10">{d.label}</span>
            <div className="h-3 flex-1 rounded-full bg-canvas">
              <div
                className="h-3 rounded-full bg-brand"
                style={{ width: `${(d.count / max) * 100}%` }}
              />
            </div>
            <span className="w-6 text-right">{d.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}