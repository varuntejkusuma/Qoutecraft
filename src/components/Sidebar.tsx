import {
  FileSpreadsheet,
  LayoutDashboard,
  Receipt,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { NavView } from '../types';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  counts: {
    quotations: number;
    invoices: number;
    customers: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
  countKey?: 'quotations' | 'invoices' | 'customers';
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'quotations', label: 'Quotations', icon: FileSpreadsheet, countKey: 'quotations' },
  { id: 'invoices', label: 'Invoices', icon: Receipt, countKey: 'invoices' },
  { id: 'customers', label: 'Customers', icon: Users, countKey: 'customers' },
  { id: 'settings', label: 'Business Settings', icon: Settings },
];

export function Sidebar({
  activeView,
  onNavigate,
  counts,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const isItemActive = (id: NavView) => {
    if (id === 'quotations' && activeView === 'quotation-builder') return true;
    return activeView === id;
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-700"
        >
          QuoteCraft
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.id);
          const count = item.countKey ? counts[item.countKey] : undefined;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 ${
                active
                  ? 'bg-teal-50 text-teal-900'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-teal-700' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof count === 'number' && (
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4 text-xs leading-relaxed text-slate-500">
        <p className="font-medium text-slate-700">Local Demo Mode</p>
        <p className="mt-0.5">
          Records are stored locally in this browser. No external payment processors connected.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-64 max-w-[82vw] flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
