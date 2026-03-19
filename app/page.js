"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const TASKS_STORAGE_KEY = "daily-planner.tasks";

const priorities = ["low", "medium", "high"];
const categories = ["school", "work", "family", "personal", "other"];

const priorityClasses = {
  high: "border-l-8 border-l-rose-500 bg-zinc-800/85",
  medium: "border-l-8 border-l-amber-400 bg-zinc-800/85",
  low: "border-l-8 border-l-emerald-500 bg-zinc-800/85",
};

const categoryBadgeClasses = {
  school: "bg-zinc-900/90 text-slate-100",
  work: "bg-zinc-900/90 text-slate-100",
  family: "bg-zinc-900/90 text-slate-100",
  personal: "bg-zinc-900/90 text-slate-100",
  other: "bg-zinc-900/90 text-slate-100",
};

const priorityBadgeClasses = {
  high: "border-rose-500/70 bg-rose-500/15 text-rose-200",
  medium: "border-amber-400/70 bg-amber-400/15 text-amber-100",
  low: "border-emerald-500/70 bg-emerald-500/15 text-emerald-200",
};

const emptyForm = {
  title: "",
  dueAt: "",
  priority: "medium",
  category: "other",
  notes: "",
};

function SparkIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.7 4.6L18 9.3l-4.3 1.7L12 16l-1.7-5-4.3-1.7 4.3-1.7L12 3Z" />
    </svg>
  );
}

function CheckIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  );
}

function PencilIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
    </svg>
  );
}

function TrashIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 6V4h8v2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 6l-1 14H6L5 6" />
    </svg>
  );
}

function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

function ListIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}

function BriefcaseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18" />
    </svg>
  );
}

function BookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h8M8 11h8" />
    </svg>
  );
}

function UsersIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
      <circle cx="9.5" cy="7" r="3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-3-3.87" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 4.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function UserIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 1 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function TagIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m20 13-7 7-9-9V4h7l9 9Z" />
      <circle cx="7.5" cy="7.5" r=".75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function renderCategoryIcon(category, className) {
  const iconProps = { className };

  switch (category) {
    case "school":
      return <BookIcon {...iconProps} />;
    case "work":
      return <BriefcaseIcon {...iconProps} />;
    case "family":
      return <UsersIcon {...iconProps} />;
    case "personal":
      return <UserIcon {...iconProps} />;
    default:
      return <TagIcon {...iconProps} />;
  }
}

function getCategoryIconClass(category) {
  switch (category) {
    case "school":
      return "text-sky-300";
    case "work":
      return "text-amber-300";
    case "family":
      return "text-rose-300";
    case "personal":
      return "text-emerald-300";
    default:
      return "text-violet-300";
  }
}

function HeroIllustration() {
  return (
    <div className="relative h-24 w-full max-w-[168px] overflow-hidden rounded-[1.4rem] border border-zinc-500 bg-zinc-500 p-3">
      <div className="absolute inset-x-4 top-4 h-8 rounded-2xl bg-zinc-400" />
      <div className="absolute left-5 top-5 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-white">
        <SparkIcon className="h-3.5 w-3.5" />
      </div>
      <div className="absolute left-11 top-5 h-1.5 w-14 rounded-full bg-white/95" />
      <div className="absolute left-11 top-8 h-1.5 w-10 rounded-full bg-zinc-200/90" />
      <div className="absolute left-5 top-14 h-10 w-[4.5rem] rounded-3xl bg-zinc-300" />
      <div className="absolute right-4 top-14 h-11 w-14 rounded-[1.1rem] bg-zinc-200" />
      <div className="absolute bottom-4 left-7 h-1.5 w-8 rounded-full bg-white/95" />
      <div className="absolute bottom-7 left-7 h-1.5 w-10 rounded-full bg-zinc-200/90" />
      <div className="absolute bottom-4 right-7 h-6 w-6 rounded-full bg-zinc-700" />
    </div>
  );
}

function createTask(form) {
  return {
    id: crypto.randomUUID(),
    title: form.title.trim(),
    dueAt: form.dueAt,
    priority: form.priority,
    category: form.category,
    notes: form.notes.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

function formatDateTime(dateTime) {
  if (!dateTime) {
    return "No date set";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateTime));
}

function getPriorityRank(priority) {
  return { high: 0, medium: 1, low: 2 }[priority] ?? 3;
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }

    if (a.dueAt && b.dueAt && a.dueAt !== b.dueAt) {
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    }

    if (a.dueAt !== b.dueAt) {
      return a.dueAt ? -1 : 1;
    }

    if (a.priority !== b.priority) {
      return getPriorityRank(a.priority) - getPriorityRank(b.priority);
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function getEndOfWeek(date) {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? 0 : 7 - day;
  result.setDate(result.getDate() + diff);
  result.setHours(23, 59, 59, 999);
  return result;
}

function getTaskCollections(tasks) {
  const now = new Date();
  const weekEnd = getEndOfWeek(now);

  const overdue = [];
  const today = [];
  const thisWeek = [];
  const upcoming = [];

  for (const task of tasks) {
    if (!task.dueAt) {
      upcoming.push(task);
      continue;
    }

    const due = new Date(task.dueAt);

    if (!task.completed && due < now) {
      overdue.push(task);
      continue;
    }

    if (isSameDay(due, now)) {
      today.push(task);
      continue;
    }

    if (due > now && due <= weekEnd) {
      thisWeek.push(task);
      continue;
    }

    upcoming.push(task);
  }

  return {
    all: sortTasks(tasks),
    overdue: sortTasks(overdue),
    today: sortTasks(today),
    thisWeek: sortTasks(thisWeek),
    upcoming: sortTasks(upcoming),
  };
}

function getUrgencyLabel(task) {
  if (!task.dueAt) {
    return "No due date";
  }

  const due = new Date(task.dueAt);
  const now = new Date();

  if (!task.completed && due < now) {
    return "Overdue";
  }

  if (isSameDay(due, now)) {
    return "Due today";
  }

  const diffHours = (due.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours <= 24) {
    return "Due soon";
  }

  return "Upcoming";
}

function getWhatsUpNext(tasks) {
  const now = new Date();

  return sortTasks(tasks.filter((task) => !task.completed))
    .slice(0, 5)
    .map((task) => ({
      ...task,
      isOverdue: task.dueAt ? new Date(task.dueAt) < now : false,
      urgencyLabel: getUrgencyLabel(task),
    }));
}

function SectionHeading({
  title,
  description,
  count,
  id,
  icon: Icon = ListIcon,
  iconClassName = "text-slate-100",
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-700/85">
            <Icon className={`h-5 w-5 ${iconClassName}`} />
          </span>
          <h2 id={id} className="text-2xl font-semibold text-slate-50">
            {title}
          </h2>
        </div>
        <p className="mt-1 text-base text-slate-300">{description}</p>
      </div>
      <div className="rounded-full border border-zinc-700 bg-zinc-700/85 px-4 py-2 text-sm font-semibold text-zinc-100">
        {count} item{count === 1 ? "" : "s"}
      </div>
    </div>
  );
}

function TaskCard({ task, editingId, onEdit, onDelete, onToggle }) {
  const urgencyLabel = getUrgencyLabel(task);
  const isCompleted = task.completed;
  const isOverdue = urgencyLabel === "Overdue";

  return (
    <li
      className={`rounded-3xl border border-zinc-800 p-4 shadow-sm ${
        isCompleted ? "bg-zinc-900 border-zinc-800" : priorityClasses[task.priority]
      }`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onToggle(task.id)}
            className="mt-1 inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-700/85 px-3 py-2 text-sm font-semibold text-slate-100"
            aria-pressed={isCompleted}
            aria-label={isCompleted ? `Uncheck ${task.title}` : `Check ${task.title}`}
          >
            <CheckIcon className="h-4 w-4 text-emerald-300" />
            {isCompleted ? "Completed" : "Mark done"}
          </button>

          <div>
            <h3
              className={`text-xl font-semibold ${
                isCompleted ? "text-slate-500 line-through" : "text-slate-50"
              }`}
            >
              {task.title}
            </h3>
            <p className="mt-1 text-base text-slate-300">
              Due: {formatDateTime(task.dueAt)}
            </p>
            {task.notes ? (
              <p className="mt-2 max-w-2xl text-base text-slate-300">{task.notes}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-sm font-semibold ${priorityBadgeClasses[task.priority]}`}
              >
                Priority: {task.priority}
              </span>
              <span
                className={`inline-flex items-center gap-2 rounded-full border border-zinc-800 px-3 py-1 text-sm font-semibold ${categoryBadgeClasses[task.category]}`}
              >
                {renderCategoryIcon(task.category, `h-4 w-4 ${getCategoryIconClass(task.category)}`)}
                Category: {task.category}
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                  isOverdue
                    ? "border-zinc-700 bg-zinc-700/85 text-slate-100"
                    : "border-zinc-700 bg-zinc-700/85 text-slate-100"
                }`}
              >
                Status: {urgencyLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => onEdit(task)}
            disabled={editingId === task.id}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-700/85 px-4 py-3 text-base font-semibold text-slate-100 disabled:opacity-60"
          >
            <PencilIcon className="h-4 w-4 text-amber-300" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-700/85 px-4 py-3 text-base font-semibold text-slate-100"
          >
            <TrashIcon className="h-4 w-4 text-rose-300" />
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

function TaskSection({
  title,
  description,
  tasks,
  editingId,
  onEdit,
  onDelete,
  onToggle,
  sectionId,
  icon,
  iconClassName,
}) {
  return (
    <section
      aria-labelledby={sectionId}
      className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6"
    >
      <SectionHeading
        title={title}
        description={description}
        count={tasks.length}
        id={sectionId}
        icon={icon}
        iconClassName={iconClassName}
      />

      {tasks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-800/85 px-4 py-6 text-lg text-slate-300">
          Nothing here right now.
        </p>
      ) : (
        <ul className="space-y-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              editingId={editingId}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("Planner ready.");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedTasks = window.localStorage.getItem(TASKS_STORAGE_KEY);
      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks);
        if (Array.isArray(parsedTasks)) {
          setTasks(parsedTasks);
        }
      }
    } catch {
      window.localStorage.removeItem(TASKS_STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [hydrated, tasks]);

  const collections = useMemo(() => getTaskCollections(tasks), [tasks]);
  const whatsUpNext = useMemo(() => getWhatsUpNext(tasks), [tasks]);
  const completedCount = tasks.filter((task) => task.completed).length;
  const hasOverdueTasks = collections.overdue.length > 0;

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setStatusMessage("Please enter a task title.");
      return;
    }

    if (editingId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: form.title.trim(),
                dueAt: form.dueAt,
                priority: form.priority,
                category: form.category,
                notes: form.notes.trim(),
              }
            : task,
        ),
      );
      setStatusMessage(`Updated task: ${form.title.trim()}.`);
    } else {
      setTasks((current) => [createTask(form), ...current]);
      setStatusMessage(`Added task: ${form.title.trim()}.`);
    }

    resetForm();
  }

  function handleEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      dueAt: task.dueAt,
      priority: task.priority,
      category: task.category,
      notes: task.notes ?? "",
    });
    setStatusMessage(`Editing task: ${task.title}.`);
  }

  function handleDelete(taskId) {
    const task = tasks.find((item) => item.id === taskId);

    setTasks((current) => current.filter((item) => item.id !== taskId));

    if (editingId === taskId) {
      resetForm();
    }

    setStatusMessage(`Deleted task: ${task?.title ?? "task"}.`);
  }

  function handleToggle(taskId) {
    const task = tasks.find((item) => item.id === taskId);

    setTasks((current) =>
      current.map((item) =>
        item.id === taskId ? { ...item, completed: !item.completed } : item,
      ),
    );

    if (task) {
      setStatusMessage(
        task.completed
          ? `Marked ${task.title} as not completed.`
          : `Marked ${task.title} as completed.`,
      );
    }
  }

  return (
    <main className="relative isolate min-h-screen text-slate-100">
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-[url('/moon-bg.png')] bg-center bg-no-repeat bg-fixed bg-[length:auto_100%] lg:bg-cover"
      />

      <div className="relative z-10 mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
        <header className="rounded-[1.6rem] border border-zinc-700 bg-zinc-800/85 p-4 text-white sm:p-4">
          <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)_minmax(320px,0.9fr)] xl:items-center xl:gap-6">
            <div className="max-w-xs">
              <HeroIllustration />
              <Link
                href="/planner-space"
                className="mt-3 inline-flex min-w-[11rem] items-center justify-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-700/85 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-zinc-600/85"
              >
                <CalendarIcon className="h-4 w-4 text-sky-300" />
                Calendar
              </Link>
            </div>

            <div className="max-w-3xl text-center xl:mx-auto">
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
                noun
              </p>
              <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">
                Productivity
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                /proh-duk-TIV-uh-tee/ the quality of being able to do and complete useful work effectively.
              </p>
            </div>

            <div className="grid max-w-[32rem] grid-cols-2 gap-2.5 xl:ml-auto">
              <div className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-3 py-2.5">
              <p className="text-sm font-semibold text-zinc-300">This Week</p>
              <p className="mt-1 text-2xl font-bold">{collections.thisWeek.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-3 py-2.5">
              <p className="text-sm font-semibold text-zinc-300">Overdue</p>
              <p className="mt-1 text-2xl font-bold">{collections.overdue.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-3 py-2.5">
              <p className="text-sm font-semibold text-zinc-300">Today</p>
              <p className="mt-1 text-2xl font-bold">{collections.today.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-3 py-2.5">
              <p className="text-sm font-semibold text-zinc-300">Done</p>
              <p className="mt-1 text-2xl font-bold">{completedCount}</p>
              </div>
            </div>
          </div>
        </header>

        <div aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        <section
          aria-labelledby="what-next-heading"
          className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6"
        >
          <SectionHeading
            title="What's Up Next"
            description="Your most urgent unfinished tasks, sorted so the next thing is obvious."
            count={whatsUpNext.length}
            id="what-next-heading"
            icon={CalendarIcon}
            iconClassName="text-sky-300"
          />

          {whatsUpNext.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-800/85 px-4 py-6 text-lg text-slate-300">
              No tasks yet. Add one below to get started.
            </p>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {whatsUpNext.map((task, index) => (
                <li
                  key={task.id}
                  className={`rounded-3xl border p-4 ${
                    task.isOverdue
                      ? "border-zinc-700 bg-zinc-800/85"
                      : index === 0
                        ? "border-zinc-700 bg-zinc-800/85"
                        : "border-zinc-700 bg-zinc-800/85"
                  }`}
                >
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-100">
                    {task.isOverdue ? "Overdue" : index === 0 ? "Next up" : "Coming up"}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-50">{task.title}</h3>
                  <p className="mt-2 text-base text-slate-300">{formatDateTime(task.dueAt)}</p>
                  <p className="mt-3 text-base text-slate-300">
                    {task.urgencyLabel}. {task.priority} priority. {task.category}.
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="h-px bg-zinc-900" />

        <div className="grid gap-5 xl:grid-cols-[minmax(0,390px)_minmax(0,1fr)] xl:items-start">
          <section className="rounded-[2rem] border border-zinc-700 bg-zinc-800/85 p-5 sm:p-6 xl:sticky xl:top-4">
            <SectionHeading
              title={editingId ? "Edit Task" : "Add Task"}
              description="A focused form for capturing tasks quickly."
              count={tasks.length}
              id="add-task-heading"
              icon={PencilIcon}
              iconClassName="text-amber-300"
            />

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="title" className="mb-2 block text-lg font-semibold text-slate-100">
                  Task title
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleFormChange}
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-4 text-lg text-slate-100"
                  placeholder="Example: Review practicum notes"
                />
              </div>

              <div>
                <label htmlFor="dueAt" className="mb-2 block text-lg font-semibold text-slate-100">
                  Due date and time
                </label>
                <input
                  id="dueAt"
                  name="dueAt"
                  type="datetime-local"
                  value={form.dueAt}
                  onChange={handleFormChange}
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-4 text-lg text-slate-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="priority" className="mb-2 block text-lg font-semibold text-slate-100">
                    Priority
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-4 text-lg text-slate-100"
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="category" className="mb-2 block text-lg font-semibold text-slate-100">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-4 text-lg text-slate-100"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="mb-2 block text-lg font-semibold text-slate-100">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleFormChange}
                  rows={4}
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-700 px-4 py-4 text-lg text-slate-100"
                  placeholder="Add details or reminders."
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="rounded-2xl bg-slate-950 px-5 py-4 text-lg font-semibold text-white"
                >
                  {editingId ? "Save changes" : "Add task"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border border-zinc-700 bg-zinc-700/85 px-5 py-4 text-lg font-semibold text-slate-100"
                >
                  Clear
                </button>
              </div>
            </form>
          </section>

          <div className="space-y-5">
            <div className="grid gap-5 2xl:grid-cols-2">
              <TaskSection
                title="Today"
                description="Tasks scheduled for today."
                tasks={collections.today}
                editingId={editingId}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
                sectionId="today"
                icon={CalendarIcon}
                iconClassName="text-emerald-300"
              />
              {hasOverdueTasks ? (
                <TaskSection
                  title="Overdue"
                  description="Late tasks that need attention first."
                  tasks={collections.overdue}
                  editingId={editingId}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                  sectionId="overdue"
                  icon={CalendarIcon}
                  iconClassName="text-rose-300"
                />
              ) : (
                <TaskSection
                  title="This Week"
                  description="Tasks coming up before the end of the week."
                  tasks={collections.thisWeek}
                  editingId={editingId}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                  sectionId="this-week"
                  icon={CalendarIcon}
                  iconClassName="text-sky-300"
                />
              )}
            </div>

            {hasOverdueTasks ? (
              <TaskSection
                title="This Week"
                description="Tasks coming up before the end of the week."
                tasks={collections.thisWeek}
                editingId={editingId}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
                sectionId="this-week"
                icon={CalendarIcon}
                iconClassName="text-sky-300"
              />
            ) : (
              <TaskSection
                title="Overdue"
                description="Late tasks that need attention first."
                tasks={collections.overdue}
                editingId={editingId}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
                sectionId="overdue"
                icon={CalendarIcon}
                iconClassName="text-rose-300"
              />
            )}

            <TaskSection
              title="Task List"
              description="All of your tasks in one clean list."
              tasks={collections.all}
              editingId={editingId}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
              sectionId="task-list"
              icon={ListIcon}
              iconClassName="text-violet-300"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
