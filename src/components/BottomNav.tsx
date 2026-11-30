import { CalendarClock, FolderKanban, Settings } from 'lucide-react';

interface BottomNavProps {
  active: 'home' | 'due' | 'settings';
  onSelect: (tab: 'home' | 'due' | 'settings') => void;
}

export function BottomNav({ active, onSelect }: BottomNavProps) {
  const tabs: { id: 'home' | 'due' | 'settings'; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: 'Work Cycles', icon: FolderKanban },
    { id: 'due', label: 'Due', icon: CalendarClock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-4xl">
        <nav className="grid grid-cols-3" aria-label="Bottom navigation">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelect(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex h-16 flex-col items-center justify-center gap-1 py-2 transition-colors hover:bg-slate-50"
              >
                <Icon
                  className={`h-6 w-6 ${
                    isActive ? 'text-slate-900' : 'text-slate-500'
                  }`}
                />
                <span
                  className={`text-[11px] font-medium ${
                    isActive ? 'text-slate-900 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
