import { addDays, isValidLocalDate, parseLocalDate } from '../core/dates';
import { isTaskOverdue } from '../core/progress';
import { getEffectiveStatuses } from '../core/statuses';
import type { LocalDateString, WorkflowStatus, WorkCycle } from '../core/types';
import { useWorkspace } from '../state/WorkspaceContext';
import { TaskCard } from '../components/TaskCard';
import { useState, useMemo } from 'react';

interface DueViewProps {
  today: LocalDateString;
  onOpenTask: (cycleId: string, sprintId: string, taskId: string) => void;
}

export function DueView({ today, onOpenTask }: DueViewProps) {
  const { settings, workCycles, sprints, tasks, toggleTaskCompletion } = useWorkspace();

  const [mode, setMode] = useState<'overdue' | 'date'>('overdue');
  const [selectedDate, setSelectedDate] = useState<LocalDateString>(today);

  // Build cycle lookup for status resolution
  const cycleMap = useMemo(() => {
    const map = new Map<string, WorkCycle>();
    for (const c of workCycles) {
      map.set(c.id, c);
    }
    return map;
  }, [workCycles]);

  // Build cycle -> statuses mapping
  const cycleStatusesMap = useMemo(() => {
    const map = new Map<string, WorkflowStatus[]>();
    for (const c of workCycles) {
      map.set(c.id, getEffectiveStatuses(c, settings));
    }
    return map;
  }, [workCycles, settings]);

  // Get tasks based on mode
  const filteredTasks = useMemo(() => {
    if (mode === 'overdue') {
      const overdueTasks = tasks.filter((t) => isTaskOverdue(t, today));
      return overdueTasks.sort((a, b) => {
        const deadlineA = a.deadline ?? '';
        const deadlineB = b.deadline ?? '';
        return deadlineA.localeCompare(deadlineB);
      });
    } else {
      const tasksByDate = tasks.filter((t) => t.deadline === selectedDate);
      // Sort incomplete first, then by deadline (which will all be the same)
      return tasksByDate.sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return 0;
      });
    }
  }, [tasks, mode, today, selectedDate]);

  const handleDateChange = (newDate: string) => {
    if (isValidLocalDate(newDate)) setSelectedDate(newDate);
  };

  const handlePrevDay = () => {
    setSelectedDate(addDays(selectedDate, -1));
  };

  const handleNextDay = () => {
    setSelectedDate(addDays(selectedDate, 1));
  };

  const handleToday = () => {
    setSelectedDate(today);
  };

  // Format count text
  const countText = useMemo(() => {
    if (mode === 'overdue') {
      const count = filteredTasks.length;
      if (count === 0) return '';
      return `${count} overdue task${count === 1 ? '' : 's'}`;
    } else {
      const count = filteredTasks.length;
      const dateDisplay = parseLocalDate(selectedDate).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      return `${count} task${count === 1 ? '' : 's'} due ${dateDisplay}`;
    }
  }, [mode, filteredTasks, selectedDate]);

  return (
    <div className="min-h-dvh bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-4xl items-center px-4 sm:px-6">
          <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            Due
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8">
        {/* Segmented Control */}
        <div className="mb-6 inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('overdue')}
            aria-pressed={mode === 'overdue'}
            className={`min-h-[44px] rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              mode === 'overdue'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Overdue
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('date');
              setSelectedDate(today);
            }}
            aria-pressed={mode === 'date'}
            className={`min-h-[44px] rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              mode === 'date'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            By date
          </button>
        </div>

        {/* Date controls (shown when in date mode) */}
        {mode === 'date' && (
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            <button
              type="button"
              onClick={handlePrevDay}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              aria-label="Previous day"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={handleNextDay}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              aria-label="Next day"
            >
              ›
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Today
            </button>
          </div>
        )}

        {/* Count line */}
        {mode === 'overdue' || (mode === 'date' && filteredTasks.length > 0) ? (
          <p className="mb-4 text-xs font-semibold text-slate-500">
            {countText}
          </p>
        ) : null}

        {/* Empty state */}
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              {mode === 'overdue'
                ? 'Nothing overdue. Nice work.'
                : `No tasks due on ${parseLocalDate(selectedDate).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}.`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const cycle = cycleMap.get(task.workCycleId);
              const sprint = sprints.find((s) => s.id === task.sprintId);
              const statuses = cycleStatusesMap.get(task.workCycleId) ?? [];
              return (
                <div key={task.id} className="space-y-1">
                  <p className="text-xs text-slate-500">
                    {cycle?.name} · {sprint?.name}
                  </p>
                  <TaskCard
                    task={task}
                    statuses={statuses}
                    today={today}
                    onOpen={() => onOpenTask(task.workCycleId, task.sprintId, task.id)}
                    onToggleComplete={() => toggleTaskCompletion(task.id)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
