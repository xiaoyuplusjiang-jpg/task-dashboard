"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const TASKS_STORAGE_KEY = "daily-planner.tasks";
const CALENDAR_ITEMS_STORAGE_KEY = "daily-planner.calendar-items";
const CALENDAR_REMINDER_STORAGE_KEY = "daily-planner.calendar-reminder";
const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const calendarItemTypes = ["event", "meeting", "task", "note"];

const emptyCalendarForm = {
  title: "",
  type: "event",
  time: "",
  notes: "",
};

function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

function ChevronLeftIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
    </svg>
  );
}

function formatMonthLabel(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatFullDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatTaskTime(dateTime) {
  if (!dateTime) {
    return "No time";
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateTime));
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

function getPriorityTone(priority) {
  switch (priority) {
    case "high":
      return "border-l-4 border-l-rose-500";
    case "medium":
      return "border-l-4 border-l-amber-400";
    default:
      return "border-l-4 border-l-emerald-500";
  }
}

function getDashboardTaskTone(task) {
  if (task.completed) {
    return "border-l-4 border-l-zinc-400";
  }

  return getPriorityTone(task.priority);
}

function getCalendarItemTone(type) {
  switch (type) {
    case "meeting":
      return "border-l-4 border-l-sky-400";
    case "task":
      return "border-l-4 border-l-amber-400";
    case "note":
      return "border-l-4 border-l-violet-400";
    default:
      return "border-l-4 border-l-emerald-400";
  }
}

function buildDateTimeFromDateKey(dateKey, time) {
  if (!time) {
    return "";
  }

  return `${dateKey}T${time}`;
}

function compareItemsByTime(a, b) {
  if (!a.sortAt && !b.sortAt) {
    return 0;
  }

  if (!a.sortAt) {
    return 1;
  }

  if (!b.sortAt) {
    return -1;
  }

  return new Date(a.sortAt).getTime() - new Date(b.sortAt).getTime();
}

export default function PlannerSpacePage() {
  const today = useMemo(() => new Date(), []);
  const [tasks, setTasks] = useState([]);
  const [calendarItems, setCalendarItems] = useState([]);
  const [calendarReminder, setCalendarReminder] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(today));
  const [calendarForm, setCalendarForm] = useState(emptyCalendarForm);
  const [editingItemId, setEditingItemId] = useState(null);

  useEffect(() => {
    try {
      const savedTasks = window.localStorage.getItem(TASKS_STORAGE_KEY);
      const savedCalendarItems = window.localStorage.getItem(CALENDAR_ITEMS_STORAGE_KEY);
      const savedCalendarReminder = window.localStorage.getItem(CALENDAR_REMINDER_STORAGE_KEY);

      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks);
        if (Array.isArray(parsedTasks)) {
          setTasks(parsedTasks);
        }
      }

      if (savedCalendarItems) {
        const parsedCalendarItems = JSON.parse(savedCalendarItems);
        if (Array.isArray(parsedCalendarItems)) {
          setCalendarItems(parsedCalendarItems);
        }
      }

      if (savedCalendarReminder) {
        setCalendarReminder(savedCalendarReminder);
      }
    } catch {
      window.localStorage.removeItem(TASKS_STORAGE_KEY);
      window.localStorage.removeItem(CALENDAR_ITEMS_STORAGE_KEY);
      window.localStorage.removeItem(CALENDAR_REMINDER_STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(CALENDAR_ITEMS_STORAGE_KEY, JSON.stringify(calendarItems));
    }
  }, [calendarItems, hydrated]);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(CALENDAR_REMINDER_STORAGE_KEY, calendarReminder);
    }
  }, [calendarReminder, hydrated]);

  const tasksByDate = useMemo(() => {
    const grouped = {};

    for (const task of tasks) {
      if (!task.dueAt) {
        continue;
      }

      const key = toDateKey(new Date(task.dueAt));
      grouped[key] ??= [];
      grouped[key].push(task);
    }

    for (const key of Object.keys(grouped)) {
      grouped[key].sort((a, b) => {
        if (!a.dueAt || !b.dueAt) {
          return 0;
        }

        return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
      });
    }

    return grouped;
  }, [tasks]);

  const calendarItemsByDate = useMemo(() => {
    const grouped = {};

    for (const item of calendarItems) {
      grouped[item.dateKey] ??= [];
      grouped[item.dateKey].push(item);
    }

    for (const key of Object.keys(grouped)) {
      grouped[key].sort(compareItemsByTime);
    }

    return grouped;
  }, [calendarItems]);

  const monthCells = useMemo(() => getMonthDays(visibleMonth), [visibleMonth]);
  const selectedTasks = useMemo(() => tasksByDate[selectedDateKey] ?? [], [selectedDateKey, tasksByDate]);
  const selectedCalendarItems = useMemo(
    () => calendarItemsByDate[selectedDateKey] ?? [],
    [calendarItemsByDate, selectedDateKey],
  );
  const selectedEntries = useMemo(() => {
    const dashboardEntries = selectedTasks.map((task) => ({
      id: task.id,
      title: task.title,
      type: "dashboard-task",
      time: formatTaskTime(task.dueAt),
      notes: task.notes,
      category: task.category,
      completed: task.completed,
      sortAt: task.dueAt,
      tone: getDashboardTaskTone(task),
      source: "dashboard",
      priority: task.priority,
    }));

    const customEntries = selectedCalendarItems.map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      time: item.time || "No time",
      notes: item.notes,
      category: null,
      completed: false,
      sortAt: item.sortAt,
      tone: getCalendarItemTone(item.type),
      source: "calendar",
      priority: null,
    }));

    return [...dashboardEntries, ...customEntries].sort(compareItemsByTime);
  }, [selectedCalendarItems, selectedTasks]);
  const selectedDate = useMemo(() => {
    const [year, month, day] = selectedDateKey.split("-").map(Number);
    return new Date(year, month - 1, day);
  }, [selectedDateKey]);
  const monthTaskCount = useMemo(
    () =>
      monthCells.reduce((count, cell) => {
        if (!cell) {
          return count;
        }
        return count + (tasksByDate[toDateKey(cell)]?.length ?? 0);
      }, 0),
    [monthCells, tasksByDate],
  );
  const monthEventCount = useMemo(
    () =>
      monthCells.reduce((count, cell) => {
        if (!cell) {
          return count;
        }

        return (
          count +
          (calendarItemsByDate[toDateKey(cell)]?.filter((item) => item.type === "event").length ??
            0)
        );
      }, 0),
    [calendarItemsByDate, monthCells],
  );
  function resetCalendarForm() {
    setCalendarForm(emptyCalendarForm);
    setEditingItemId(null);
  }

  function showPreviousMonth() {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  }

  function showNextMonth() {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  }

  function handleCalendarFormChange(event) {
    const { name, value } = event.target;
    setCalendarForm((current) => ({ ...current, [name]: value }));
  }

  function handleCalendarSubmit(event) {
    event.preventDefault();

    if (!calendarForm.title.trim()) {
      return;
    }

    const nextItem = {
      id: editingItemId ?? crypto.randomUUID(),
      dateKey: selectedDateKey,
      title: calendarForm.title.trim(),
      type: calendarForm.type,
      time: calendarForm.time,
      notes: calendarForm.notes.trim(),
      sortAt: buildDateTimeFromDateKey(selectedDateKey, calendarForm.time),
      createdAt: new Date().toISOString(),
    };

    if (editingItemId) {
      setCalendarItems((current) =>
        current.map((item) => (item.id === editingItemId ? { ...item, ...nextItem } : item)),
      );
    } else {
      setCalendarItems((current) => [...current, nextItem]);
    }

    resetCalendarForm();
  }

  function handleEditCalendarItem(item) {
    setEditingItemId(item.id);
    setCalendarForm({
      title: item.title,
      type: item.type,
      time: item.time,
      notes: item.notes ?? "",
    });
  }

  function handleDeleteCalendarItem(itemId) {
    setCalendarItems((current) => current.filter((item) => item.id !== itemId));

    if (editingItemId === itemId) {
      resetCalendarForm();
    }
  }

  return (
    <main className="min-h-screen bg-black px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6">
          <div className="space-y-4">
            <div>
              <Link
                href="/"
                className="mb-3 inline-flex rounded-2xl border border-zinc-700 bg-zinc-700/85 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
              >
                Back to dashboard
              </Link>
            </div>

            <div className="mx-auto w-full max-w-xl">
              <div className="rounded-[1.4rem] border border-zinc-700 bg-zinc-700/85 p-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-zinc-600 bg-black/30">
                    <CalendarIcon className="h-4 w-4 text-amber-300" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
                      Reminders
                    </p>
                    <label htmlFor="calendar-reminder" className="sr-only">
                      Calendar reminder notes
                    </label>
                    <textarea
                      id="calendar-reminder"
                      value={calendarReminder}
                      onChange={(event) => setCalendarReminder(event.target.value)}
                      rows={4}
                      className="mt-2 w-full rounded-2xl border border-zinc-600 bg-black/20 px-3 py-3 text-sm leading-6 text-slate-100 placeholder:text-slate-400"
                      placeholder="Type reminders, ideas, or planning notes for your calendar page."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]">
          <section className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
                  Month View
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">{formatMonthLabel(visibleMonth)}</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showPreviousMonth}
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-700/85 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
                >
                  <ChevronLeftIcon className="h-4 w-4 text-sky-300" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                    setSelectedDateKey(toDateKey(today));
                  }}
                  className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={showNextMonth}
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-700/85 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
                >
                  Next
                  <ChevronRightIcon className="h-4 w-4 text-sky-300" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekdayLabels.map((label) => (
                <div
                  key={label}
                  className="rounded-2xl border border-zinc-700 bg-zinc-700/60 px-2 py-3 text-center text-sm font-semibold text-zinc-200"
                >
                  {label}
                </div>
              ))}

              {monthCells.map((cell, index) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="min-h-[8.5rem] rounded-2xl border border-zinc-800 bg-zinc-900/40"
                    />
                  );
                }

                const dateKey = toDateKey(cell);
                const dayTasks = tasksByDate[dateKey] ?? [];
                const dayCalendarItems = calendarItemsByDate[dateKey] ?? [];
                const dayEntries = [
                  ...dayTasks.map((task) => ({
                    id: task.id,
                    title: task.title,
                    time: formatTaskTime(task.dueAt),
                    tone: getDashboardTaskTone(task),
                    completed: task.completed,
                  })),
                  ...dayCalendarItems.map((item) => ({
                    id: item.id,
                    title: item.title,
                    time: item.time || "No time",
                    tone: getCalendarItemTone(item.type),
                    completed: false,
                  })),
                ].sort(compareItemsByTime);
                const isSelected = dateKey === selectedDateKey;
                const isToday = dateKey === toDateKey(today);

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(dateKey)}
                    className={`min-h-[8.5rem] rounded-2xl border p-3 text-left transition ${
                      isSelected
                        ? "border-sky-300 bg-zinc-700/95"
                        : isToday
                          ? "border-emerald-400 bg-zinc-800/85"
                          : "border-zinc-700 bg-zinc-800/75 hover:bg-zinc-700/75"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-base font-semibold text-white">{cell.getDate()}</span>
                      <span className="rounded-full border border-zinc-600 bg-black/40 px-2 py-1 text-xs font-semibold text-zinc-200">
                        {dayEntries.length}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {dayEntries.slice(0, 3).map((entry) => (
                        <div
                          key={entry.id}
                          className={`rounded-xl bg-black/30 px-2.5 py-2 text-xs text-slate-200 ${entry.tone}`}
                        >
                          <p
                            className={`truncate font-semibold ${
                              entry.completed ? "text-zinc-300 line-through" : ""
                            }`}
                          >
                            {entry.title}
                          </p>
                          <p className="mt-1 text-zinc-300">{entry.time}</p>
                        </div>
                      ))}

                      {dayEntries.length > 3 ? (
                        <p className="text-xs font-semibold text-zinc-300">
                          +{dayEntries.length - 3} more item{dayEntries.length - 3 === 1 ? "" : "s"}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
              Selected Day
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">{formatFullDate(selectedDate)}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Add your own events, meetings, notes, and extra tasks here. Dashboard tasks with due
              dates on this day still appear automatically too.
            </p>

            <form className="mt-5 space-y-3 rounded-2xl border border-zinc-700 bg-zinc-900/50 p-4" onSubmit={handleCalendarSubmit}>
              <div>
                <label htmlFor="calendar-title" className="mb-2 block text-sm font-semibold text-slate-100">
                  Title
                </label>
                <input
                  id="calendar-title"
                  name="title"
                  type="text"
                  value={calendarForm.title}
                  onChange={handleCalendarFormChange}
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-3 text-sm text-slate-100"
                  placeholder="Add an event, meeting, task, or note"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="calendar-type" className="mb-2 block text-sm font-semibold text-slate-100">
                    Type
                  </label>
                  <select
                    id="calendar-type"
                    name="type"
                    value={calendarForm.type}
                    onChange={handleCalendarFormChange}
                    className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-3 text-sm text-slate-100"
                  >
                    {calendarItemTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="calendar-time" className="mb-2 block text-sm font-semibold text-slate-100">
                    Time
                  </label>
                  <input
                    id="calendar-time"
                    name="time"
                    type="time"
                    value={calendarForm.time}
                    onChange={handleCalendarFormChange}
                    className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-3 text-sm text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="calendar-notes" className="mb-2 block text-sm font-semibold text-slate-100">
                  Notes
                </label>
                <textarea
                  id="calendar-notes"
                  name="notes"
                  value={calendarForm.notes}
                  onChange={handleCalendarFormChange}
                  rows={3}
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-3 text-sm text-slate-100"
                  placeholder="Optional details"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
                >
                  {editingItemId ? "Save item" : "Add item"}
                </button>
                <button
                  type="button"
                  onClick={resetCalendarForm}
                  className="rounded-2xl border border-zinc-700 bg-black/40 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-zinc-800/80"
                >
                  Clear
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-3">
              {selectedEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 px-4 py-6 text-sm text-slate-300">
                  No scheduled items on this day.
                </div>
              ) : (
                selectedEntries.map((entry) => (
                  <div
                    key={`${entry.source}-${entry.id}`}
                    className={`rounded-2xl border border-zinc-700 bg-zinc-900/70 p-4 ${entry.tone}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{entry.title}</h3>
                        <p className="mt-1 text-sm text-slate-300">{entry.time}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end">
                        <span className="rounded-full border border-zinc-600 bg-zinc-800/90 px-3 py-1 text-xs font-semibold uppercase text-zinc-200">
                          {entry.source === "dashboard" ? "dashboard task" : entry.type}
                        </span>
                        {entry.category ? (
                          <span className="rounded-full border border-zinc-600 bg-zinc-800/90 px-3 py-1 text-xs font-semibold uppercase text-zinc-200">
                            {entry.category}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {entry.notes ? (
                      <p className="mt-3 text-sm leading-6 text-slate-300">{entry.notes}</p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                      {entry.source === "dashboard" ? (
                        <>
                          <span className="rounded-full border border-zinc-600 bg-black/40 px-3 py-1 text-zinc-200">
                            {entry.completed ? "Completed" : "Open"}
                          </span>
                          <span className="rounded-full border border-zinc-600 bg-black/40 px-3 py-1 text-zinc-200">
                            {entry.priority} priority
                          </span>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleEditCalendarItem(
                                selectedCalendarItems.find((item) => item.id === entry.id),
                              )
                            }
                            className="rounded-full border border-zinc-600 bg-black/40 px-3 py-1 text-zinc-200 transition hover:bg-zinc-800/80"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCalendarItem(entry.id)}
                            className="rounded-full border border-zinc-600 bg-black/40 px-3 py-1 text-zinc-200 transition hover:bg-zinc-800/80"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
