"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { formatDateRange, formatDay } from "@/lib/utils";
import AppHeader from "@/components/AppHeader";
import type { Entry, Task, TaskForm } from "@/lib/types";

const TARGET_HOURS = 40;
const PROJECTS = ["Project Alpha", "Project Beta", "Project Name", "Internal", "Client Work"];
const WORK_TYPES = ["Bug fixes", "Homepage Development", "API Integration", "Code Review", "Design Review", "Testing", "Documentation"];
const EMPTY_FORM: TaskForm = { projectName: "", taskName: "", description: "", hours: 4 };

interface EntryModalProps {
  title: string;
  form: TaskForm;
  setForm: (form: TaskForm) => void;
  onSave: () => void;
  onClose: () => void;
}

function EntryModal({ title, form, setForm, onSave, onClose }: EntryModalProps) {
  const [errors, setErrors] = useState<Partial<Record<keyof TaskForm, string>>>({});

  function handleSave() {
    const e: Partial<Record<keyof TaskForm, string>> = {};
    if (!form.projectName) e.projectName = "Please select a project";
    if (!form.taskName) e.taskName = "Please select a type of work";
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    onSave();
  }

  return (
    <div className="fixed inset-0 bg-[#3d4a5c]/80 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="px-6 pb-6 space-y-5">
          <div>
            <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1.5">
              Select Project <span className="text-red-500">*</span>
              <span className="w-4 h-4 rounded-full border border-gray-400 text-gray-400 text-xs flex items-center justify-center leading-none cursor-default" title="Choose the project this task belongs to">i</span>
            </label>
            <div className="relative">
              <select
                value={form.projectName}
                onChange={(e) => { setForm({ ...form, projectName: e.target.value }); setErrors((prev) => ({ ...prev, projectName: "" })); }}
                className={`w-full appearance-none px-3 py-2.5 border rounded-md text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${errors.projectName ? "border-red-400" : "border-gray-300"}`}
              >
                <option value="">Project Name</option>
                {PROJECTS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">▼</span>
            </div>
            {errors.projectName && <p className="text-xs text-red-500 mt-1">{errors.projectName}</p>}
          </div>

          <div>
            <label className="flex items-center gap-1 text-sm font-medium text-gray-800 mb-1.5">
              Type of Work <span className="text-red-500">*</span>
              <span className="w-4 h-4 rounded-full border border-gray-400 text-gray-400 text-xs flex items-center justify-center leading-none cursor-default" title="The category of work done">i</span>
            </label>
            <div className="relative">
              <select
                value={form.taskName}
                onChange={(e) => { setForm({ ...form, taskName: e.target.value }); setErrors((prev) => ({ ...prev, taskName: "" })); }}
                className={`w-full appearance-none px-3 py-2.5 border rounded-md text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${errors.taskName ? "border-red-400" : "border-gray-300"}`}
              >
                <option value="">Select type</option>
                {WORK_TYPES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">▼</span>
            </div>
            {errors.taskName && <p className="text-xs text-red-500 mt-1">{errors.taskName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1.5">
              Task description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="Write text here ..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">A note for extra info</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1.5">
              Hours <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center">
              <button type="button" onClick={() => setForm({ ...form, hours: Math.max(0.5, Number(form.hours) - 0.5) })}
                className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-l-md text-gray-600 hover:bg-gray-50 text-lg font-medium">−</button>
              <div className="w-14 h-9 flex items-center justify-center border-t border-b border-gray-300 text-sm font-medium text-gray-800">{form.hours}</div>
              <button type="button" onClick={() => setForm({ ...form, hours: Math.min(24, Number(form.hours) + 0.5) })}
                className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-r-md text-gray-600 hover:bg-gray-50 text-lg font-medium">+</button>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={handleSave} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors">
              {title === "Edit Entry" ? "Save changes" : "Add entry"}
            </button>
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WeekPage() {
  const { status } = useSession();
  const router = useRouter();
  const { id: weekId } = useParams<{ id: string }>();

  const [week, setWeek] = useState<Entry | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [addForm, setAddForm] = useState<TaskForm>(EMPTY_FORM);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [editForm, setEditForm] = useState<TaskForm>(EMPTY_FORM);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const menuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, weekId]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!openMenu) return;
      const el = menuRefs.current[openMenu];
      if (el && !el.contains(e.target as Node)) setOpenMenu(null);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [openMenu]);

  async function loadData() {
    setLoading(true);
    const [weekRes, tasksRes] = await Promise.all([
      fetch(`/api/entries/${weekId}`),
      fetch(`/api/tasks?weekId=${weekId}`),
    ]);
    if (weekRes.ok) setWeek(await weekRes.json());
    if (tasksRes.ok) setTasks(await tasksRes.json());
    setLoading(false);
  }

  function getWeekDays(startDate: string): string[] {
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      return d.toISOString().split("T")[0];
    });
  }

  const totalHours = tasks.reduce((sum, t) => sum + Number(t.hours), 0);
  const progressPct = Math.min(100, Math.round((totalHours / TARGET_HOURS) * 100));

  async function handleAddSave() {
    if (!addForm.projectName || !addForm.taskName) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekId, date: addingDay, ...addForm, hours: Number(addForm.hours) }),
    });
    if (res.ok) {
      const created: Task = await res.json();
      setTasks((prev) => [...prev, created]);
    }
    setAddingDay(null);
    setAddForm(EMPTY_FORM);
  }

  async function handleEditSave() {
    if (!editTask) return;
    const res = await fetch(`/api/tasks/${editTask.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editForm, hours: Number(editForm.hours) }),
    });
    if (res.ok) {
      const updated: Task = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    }
    setEditTask(null);
  }

  async function handleDelete(taskId: string) {
    const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    if (res.ok) setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setOpenMenu(null);
  }

  if (status === "loading" || loading) {
    return <div className="text-center py-20 text-gray-500">Loading...</div>;
  }

  const weekDays = week ? getWeekDays(week.startDate) : [];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <AppHeader onLogoClick={() => router.push("/dashboard")} />

      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">This week&apos;s timesheet</h1>
            <div className="flex flex-col items-start sm:items-end gap-1 w-full sm:w-48 sm:min-w-48">
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium text-gray-700">{totalHours}/{TARGET_HOURS} hrs</span>
                <span className="text-xs text-gray-500">100%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-orange-400 h-2 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>

          {week && (
            <p className="text-sm text-gray-500 mb-8">{formatDateRange(week.startDate, week.endDate)}</p>
          )}

          <div className="space-y-6">
            {weekDays.map((date) => {
              const dayTasks = tasks.filter((t) => t.date === date);
              return (
                <div key={date}>
                  <div className="text-sm font-semibold text-gray-800 mb-2">{formatDay(date)}</div>
                  <div className="border border-gray-200 rounded-md">
                    {dayTasks.map((task) => (
                      <div key={task.id} className="flex items-center px-3 sm:px-4 py-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 gap-2">
                        <span className="flex-1 text-sm text-gray-800 min-w-0 truncate">{task.taskName}</span>
                        <span className="text-sm text-gray-500 shrink-0">{task.hours} hrs</span>
                        <span className="hidden sm:inline px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full whitespace-nowrap shrink-0">
                          {task.projectName}
                        </span>
                        <div className="relative" ref={(el) => { menuRefs.current[task.id] = el; }}>
                          <button
                            onClick={() => setOpenMenu(openMenu === task.id ? null : task.id)}
                            className="p-1 text-gray-400 hover:text-gray-700 rounded text-sm"
                          >
                            •••
                          </button>
                          {openMenu === task.id && (
                            <div className="absolute right-0 top-7 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-24">
                              <button
                                onClick={() => {
                                  setEditTask(task);
                                  setEditForm({ projectName: task.projectName, taskName: task.taskName, description: task.description ?? "", hours: task.hours });
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(task.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-50"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => { setAddingDay(date); setAddForm(EMPTY_FORM); }}
                      className="w-full px-4 py-2.5 text-sm text-gray-400 hover:text-blue-500 hover:bg-blue-50 border-t border-dashed border-gray-200 flex items-center justify-center gap-1 transition-colors"
                    >
                      <span className="text-base leading-none">+</span> Add new task
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-8 py-5 text-center text-sm text-gray-500">
          © 2024 tentwenty. All rights reserved.
        </div>
      </footer>

      {addingDay && (
        <EntryModal title="Add New Entry" form={addForm} setForm={setAddForm}
          onSave={handleAddSave} onClose={() => { setAddingDay(null); setAddForm(EMPTY_FORM); }} />
      )}
      {editTask && (
        <EntryModal title="Edit Entry" form={editForm} setForm={setEditForm}
          onSave={handleEditSave} onClose={() => setEditTask(null)} />
      )}
    </div>
  );
}