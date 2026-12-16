// Uses your local time. toISOString() uses UTC, which can give the wrong day.
export function toDateString(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(value: string, amount: number) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return toDateString(date);
}

export function weekDays(value: string) {
  const day = new Date(`${value}T12:00:00`).getDay(); // Sunday is 0
  const monday = addDays(value, -((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}