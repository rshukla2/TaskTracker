import { useEffect, useState } from 'react';
import { useHashRoute } from './hooks/useHashRoute';
import { useLocalToday } from './hooks/useLocalToday';
import { useWorkspace, WorkspaceProvider } from './state/WorkspaceContext';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './views/HomeView';
import { SettingsView } from './views/SettingsView';
import { SprintDetailView } from './views/SprintDetailView';
import { TaskDetailView } from './views/TaskDetailView';
import { WorkCycleDetailView } from './views/WorkCycleDetailView';
import { WorkCycleSettingsView } from './views/WorkCycleSettingsView';
import { DueView } from './views/DueView';

type Tab = 'home' | 'due' | 'settings';

function isTab(view: string): view is Tab {
  return view === 'home' || view === 'due' || view === 'settings';
}

function TaskTrackerRouter() {
  const { loading, error } = useWorkspace();
  const { route, navigate } = useHashRoute();
  const today = useLocalToday();
  // Highlight the tab the user is in; inner screens (cycle/sprint/task) keep the tab they came from.
  const [lastTab, setLastTab] = useState<Tab>(isTab(route.view) ? route.view : 'home');
  useEffect(() => {
    if (isTab(route.view)) setLastTab(route.view);
  }, [route.view]);

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white px-4 text-sm text-slate-600">
        Loading workspace…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white px-4">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
          <p className="font-semibold">Unable to open local storage</p>
          <p className="mt-1 text-rose-800">{error}</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (route.view) {
      case 'home':
        return (
          <HomeView
            today={today}
            onOpenCycle={(cycleId) => navigate({ view: 'cycle', cycleId })}
          />
        );
      case 'due':
        return (
          <DueView
            today={today}
            onOpenTask={(cycleId, sprintId, taskId) =>
              navigate({ view: 'task', cycleId, sprintId, taskId })
            }
          />
        );
      case 'settings':
        return <SettingsView />;
      case 'cycle':
        return (
          <WorkCycleDetailView
            cycleId={route.cycleId}
            today={today}
            onBack={() => navigate({ view: 'home' })}
            onOpenCycleSettings={() =>
              navigate({ view: 'cycle-settings', cycleId: route.cycleId })
            }
            onOpenSprint={(sprintId) =>
              navigate({ view: 'sprint', cycleId: route.cycleId, sprintId })
            }
          />
        );
      case 'cycle-settings':
        return (
          <WorkCycleSettingsView
            cycleId={route.cycleId}
            onBack={() => navigate({ view: 'cycle', cycleId: route.cycleId })}
            onDeleted={() => navigate({ view: 'home' }, { replace: true })}
          />
        );
      case 'sprint':
        return (
          <SprintDetailView
            cycleId={route.cycleId}
            sprintId={route.sprintId}
            today={today}
            onBackToCycle={() => navigate({ view: 'cycle', cycleId: route.cycleId })}
            onOpenTask={(taskId) =>
              navigate({
                view: 'task',
                cycleId: route.cycleId,
                sprintId: route.sprintId,
                taskId,
              })
            }
            onSprintReplaced={(newSprintId) =>
              navigate(
                { view: 'sprint', cycleId: route.cycleId, sprintId: newSprintId },
                { replace: true }
              )
            }
          />
        );
      case 'task':
        return (
          <TaskDetailView
            cycleId={route.cycleId}
            sprintId={route.sprintId}
            taskId={route.taskId}
            today={today}
            onBackToSprint={() =>
              navigate({
                view: 'sprint',
                cycleId: route.cycleId,
                sprintId: route.sprintId,
              })
            }
            onMovedToSprint={(newSprintId) =>
              navigate({ view: 'task', cycleId: route.cycleId, sprintId: newSprintId, taskId: route.taskId }, { replace: true })
            }
          />
        );
    }
  };

  const activeTab: Tab = isTab(route.view) ? route.view : lastTab;
  return (
    <div className="min-h-dvh bg-white">
      {renderContent()}
      <BottomNav active={activeTab} onSelect={(tab) => navigate({ view: tab })} />
    </div>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <TaskTrackerRouter />
    </WorkspaceProvider>
  );
}
