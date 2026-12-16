import { useId } from "react";

type SelectProps = React.ComponentProps<"select"> & { label: string };

export function Select({ label, children, ...props }: SelectProps) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold">{label}</label>
      <select id={id} className="w-full rounded-lg border border-line bg-surface px-3 py-2.5" {...props}>
        {children}
      </select>
    </div>
  );
}