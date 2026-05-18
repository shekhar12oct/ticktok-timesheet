export function formatDay(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateRange(startDate: string, endDate: string): string {
  const s = new Date(startDate + "T00:00:00");
  const e = new Date(endDate + "T00:00:00");
  const sMonth = s.toLocaleString("default", { month: "long" });
  const eMonth = e.toLocaleString("default", { month: "long" });
  const year = s.getFullYear();
  if (sMonth === eMonth) return `${s.getDate()} - ${e.getDate()} ${sMonth}, ${year}`;
  return `${s.getDate()} ${sMonth} - ${e.getDate()} ${eMonth}, ${year}`;
}