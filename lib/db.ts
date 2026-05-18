import type { Entry, Task, StatusKey } from "./types";

export function statusFromHours(hours: number): StatusKey {
  if (hours >= 40) return "submitted";
  if (hours > 0) return "draft";
  return "missing";
}

function weekStartDate(week: number): Date {
  return new Date(2024, 0, 1 + (week - 1) * 7);
}

function weekDateRange(week: number): { start: Date; end: Date } {
  const start = weekStartDate(week);
  const end = new Date(start);
  end.setDate(end.getDate() + 4);
  return { start, end };
}

function toISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

function generateEntries(): Entry[] {
  const hoursCycle = [40, 40, 24, 40, 0];
  const result: Entry[] = [];
  for (let week = 1; week <= 495; week++) {
    const hours = hoursCycle[(week - 1) % hoursCycle.length];
    const { start, end } = weekDateRange(week);
    result.push({
      id: String(week),
      week,
      hours,
      status: statusFromHours(hours),
      startDate: toISO(start),
      endDate: toISO(end),
    });
  }
  return result;
}

function seedTasks(): { tasks: Task[]; nextId: number } {
  const taskNames = ["Homepage Development", "API Integration", "Code Review", "Bug Fixes", "Design Review"];
  const projects = ["Project Alpha", "Project Beta", "Project Name", "Internal", "Client Work"];
  const result: Task[] = [];
  let tid = 1;

  const w1 = ["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-04", "2024-01-05"];
  w1.forEach((date, i) => {
    result.push({ id: `t${tid++}`, weekId: "1", date, taskName: taskNames[i % 5], hours: 4, projectName: projects[i % 5] });
    result.push({ id: `t${tid++}`, weekId: "1", date, taskName: taskNames[(i + 2) % 5], hours: 4, projectName: projects[(i + 1) % 5] });
  });

  const w2 = ["2024-01-08", "2024-01-09", "2024-01-10", "2024-01-11", "2024-01-12"];
  w2.slice(0, 3).forEach((date, i) => {
    result.push({ id: `t${tid++}`, weekId: "2", date, taskName: taskNames[i % 5], hours: 4, projectName: projects[i % 5] });
    result.push({ id: `t${tid++}`, weekId: "2", date, taskName: taskNames[(i + 1) % 5], hours: 4, projectName: projects[(i + 2) % 5] });
  });

  const w3 = ["2024-01-15", "2024-01-16", "2024-01-17", "2024-01-18", "2024-01-19"];
  w3.forEach((date, i) => {
    result.push({ id: `t${tid++}`, weekId: "3", date, taskName: taskNames[(i + 1) % 5], hours: 4, projectName: projects[i % 5] });
    result.push({ id: `t${tid++}`, weekId: "3", date, taskName: taskNames[(i + 3) % 5], hours: 4, projectName: projects[(i + 2) % 5] });
  });

  result.push({ id: `t${tid++}`, weekId: "4", date: "2024-01-22", taskName: "Homepage Development", hours: 4, projectName: "Project Name" });
  result.push({ id: `t${tid++}`, weekId: "4", date: "2024-01-22", taskName: "API Integration", hours: 4, projectName: "Project Alpha" });
  result.push({ id: `t${tid++}`, weekId: "4", date: "2024-01-23", taskName: "Homepage Development", hours: 4, projectName: "Project Name" });
  result.push({ id: `t${tid++}`, weekId: "4", date: "2024-01-23", taskName: "Code Review", hours: 4, projectName: "Project Beta" });
  result.push({ id: `t${tid++}`, weekId: "4", date: "2024-01-23", taskName: "Bug Fixes", hours: 4, projectName: "Internal" });

  return { tasks: result, nextId: tid };
}

const seeded = seedTasks();
export let entries: Entry[] = generateEntries();
export let tasks: Task[] = seeded.tasks;
export let nextTaskId: number = seeded.nextId;

export function createTaskId(): string {
  return `t${nextTaskId++}`;
}