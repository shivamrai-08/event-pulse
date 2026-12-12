import React, { useState } from 'react';
import {
  Activity,
  Award,
  ChevronDown,
  MonitorPlay,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import { useEventPulse } from '../context/EventPulseContext';
import type { AppView } from '../types/event';

interface TopNavProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

const ROLE_ITEMS: {
  id: Exclude<AppView, 'verify'>;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'organizer', label: 'Organizer', icon: SlidersHorizontal },
  { id: 'participant', label: 'Participant', icon: UserCheck },
  { id: 'stage', label: 'Stage Mode', icon: MonitorPlay },
];

export const TopNav: React.FC<TopNavProps> = ({ activeView, onChangeView }) => {
  const { state, activeEvent, setActiveEvent, resetDemo } = useEventPulse();
  const [justReset, setJustReset] = useState(false);

  const isStage = activeView === 'stage';

  const handleReset = () => {
    resetDemo();
    setJustReset(true);
    setTimeout(() => setJustReset(false), 1600);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isStage
          ? 'border-slate-800/80 bg-slate-950/90 text-slate-100'
          : 'border-slate-200/90 bg-white/90 text-slate-900'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Logo + Active Event Selector */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onChangeView('organizer')}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Activity className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              EventPulse
            </span>
          </button>

          <div
            className={`hidden h-5 w-px sm:block ${
              isStage ? 'bg-slate-800' : 'bg-slate-200'
            }`}
          />

          {/* Active Event Selector Dropdown */}
          <div className="relative flex items-center">
            <span
              className={`pointer-events-none absolute left-2.5 h-2 w-2 rounded-full ${
                activeEvent.status === 'Live Now'
                  ? 'bg-emerald-500 ring-4 ring-emerald-500/20'
                  : activeEvent.status === 'Upcoming'
                    ? 'bg-indigo-500'
                    : 'bg-slate-400'
              }`}
            />
            <select
              aria-label="Select active event"
              value={activeEvent.id}
              onChange={(e) => setActiveEvent(e.target.value)}
              className={`max-w-[210px] appearance-none truncate rounded-lg border py-1.5 pr-8 pl-7 text-xs font-medium transition-colors focus:ring-2 focus:ring-indigo-500/30 focus:outline-none sm:max-w-[260px] sm:text-sm ${
                isStage
                  ? 'border-slate-800 bg-slate-900 text-slate-100 hover:border-slate-700'
                  : 'border-slate-200 bg-slate-50/80 text-slate-800 hover:border-slate-300 hover:bg-white'
              }`}
            >
              {state.events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.title} ({evt.scale})
                </option>
              ))}
            </select>
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 ${
                isStage ? 'text-slate-400' : 'text-slate-500'
              }`}
            />
          </div>
        </div>

        {/* Center: Prominent 3-Way Role Switcher Pill */}
        <nav
          aria-label="Role switcher"
          className={`order-3 flex w-full items-center justify-center rounded-xl border p-1 sm:order-2 sm:w-auto ${
            isStage
              ? 'border-slate-800 bg-slate-900/90'
              : 'border-slate-200 bg-slate-100/80'
          }`}
        >
          {ROLE_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeView(id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
                  isActive
                    ? isStage
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/80'
                    : isStage
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Verify Cert Link + Subtle Reset Demo */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={() => onChangeView('verify')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              activeView === 'verify'
                ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200'
                : isStage
                  ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Verify Cert</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset demo data to initial state across all tabs"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              isStage
                ? 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900 hover:text-slate-200'
                : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <RotateCcw
              className={`h-3.5 w-3.5 ${justReset ? 'text-emerald-500' : ''}`}
            />
            <span className="hidden md:inline">
              {justReset ? 'Reset!' : 'Reset Demo'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
