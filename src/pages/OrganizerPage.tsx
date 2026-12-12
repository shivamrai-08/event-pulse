import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowBigUp,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  QrCode,
  Radio,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { CreateEventModal } from '../components/CreateEventModal';
import { useEventPulse } from '../context/EventPulseContext';
import type { EventStatus, RegistrationStatus } from '../types/event';

type OrganizerTab = 'overview' | 'schedule' | 'attendees' | 'engagement';

const LIFECYCLE_STEPS: EventStatus[] = ['Upcoming', 'Live Now', 'Completed'];

const TABS: {
  id: OrganizerTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview & Lifecycle', icon: LayoutDashboard },
  { id: 'schedule', label: 'Schedule Manager', icon: Calendar },
  { id: 'attendees', label: 'Attendee & QR Desk', icon: QrCode },
  { id: 'engagement', label: 'Live Engagement', icon: Radio },
];

const STATUS_BADGE_STYLES: Record<RegistrationStatus, string> = {
  Registered: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  'Checked-In': 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Waitlisted: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
};

export const OrganizerPage: React.FC = () => {
  const {
    activeEvent,
    updateEventStatus,
    addSession,
    deleteSession,
    toggleAttendeeCheckIn,
    checkInByTicketCode,
    cancelRegistration,
    sendBroadcast,
    clearBroadcast,
    launchPoll,
    closePoll,
    toggleQuestionAnswered,
  } = useEventPulse();

  const [activeTab, setActiveTab] = useState<OrganizerTab>('overview');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Schedule form state
  const [sesTitle, setSesTitle] = useState('');
  const [sesStart, setSesStart] = useState('3:15 PM');
  const [sesEnd, setSesEnd] = useState('4:00 PM');
  const [sesSpeaker, setSesSpeaker] = useState('');
  const [sesTrack, setSesTrack] = useState(activeEvent.tracks[0] || 'Main Room');

  // Attendee & QR desk state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RegistrationStatus>('All');
  const [qrTicketInput, setQrTicketInput] = useState('');
  const [deskFeedback, setDeskFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Engagement state
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastPriority, setBroadcastPriority] = useState<'info' | 'urgent'>('info');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [pollOpt3, setPollOpt3] = useState('');

  // Derived KPI metrics
  const registeredList = activeEvent.attendees.filter(
    (a) => a.registrationStatus !== 'Waitlisted'
  );
  const waitlistedList = activeEvent.attendees.filter(
    (a) => a.registrationStatus === 'Waitlisted'
  );
  const checkedInCount = activeEvent.attendees.filter(
    (a) => a.registrationStatus === 'Checked-In'
  ).length;
  const checkedInPct =
    registeredList.length > 0
      ? Math.round((checkedInCount / registeredList.length) * 100)
      : 0;

  const totalPollVotes = activeEvent.polls.reduce(
    (acc, poll) => acc + poll.options.reduce((s, o) => s + o.votes, 0),
    0
  );
  const activeEngagementCount =
    totalPollVotes + activeEvent.questions.length + activeEvent.broadcasts.length;

  const activePoll = activeEvent.polls.find((p) => p.isActive);

  const filteredAttendees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeEvent.attendees.filter((att) => {
      const matchesStatus =
        statusFilter === 'All' || att.registrationStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        att.name.toLowerCase().includes(q) ||
        att.email.toLowerCase().includes(q) ||
        att.company.toLowerCase().includes(q) ||
        att.ticketCode.toLowerCase().includes(q)
      );
    });
  }, [activeEvent.attendees, searchQuery, statusFilter]);

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesTitle.trim()) return;
    addSession(activeEvent.id, {
      title: sesTitle,
      startTime: sesStart,
      endTime: sesEnd,
      speaker: sesSpeaker,
      track: sesTrack,
    });
    setSesTitle('');
    setSesSpeaker('');
  };

  const handleQrCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkInByTicketCode(activeEvent.id, qrTicketInput);
    setDeskFeedback({
      type: res.ok ? 'success' : 'error',
      text: res.message,
    });
    if (res.ok) {
      setQrTicketInput('');
    }
  };

  const handleCancelRegistration = (attendeeId: string) => {
    const result = cancelRegistration(activeEvent.id, attendeeId);
    if (result.removedName) {
      setDeskFeedback({
        type: 'info',
        text: result.promotedName
          ? `Cancelled ${result.removedName}. Auto-promoted ${result.promotedName} from Waitlist to Registered!`
          : `Cancelled registration for ${result.removedName}.`,
      });
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    sendBroadcast(activeEvent.id, broadcastText, broadcastPriority);
    setBroadcastText('');
  };

  const handleLaunchPoll = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = [pollOpt1, pollOpt2, pollOpt3].filter((o) => o.trim().length > 0);
    if (!pollQuestion.trim() || opts.length < 2) return;
    launchPoll(activeEvent.id, pollQuestion, opts);
    setPollQuestion('');
    setPollOpt1('');
    setPollOpt2('');
    setPollOpt3('');
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Event Header + Create New Event CTA */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
              {activeEvent.scale} Scale
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                activeEvent.status === 'Live Now'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : activeEvent.status === 'Upcoming'
                    ? 'bg-slate-100 text-slate-700'
                    : 'bg-slate-100 text-slate-500'
              }`}
            >
              {activeEvent.status === 'Live Now' && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
              {activeEvent.status}
            </span>
            <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              Cap {activeEvent.capacity}
            </span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {activeEvent.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              {activeEvent.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {activeEvent.location}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Prominent + Create New Event Button */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create New Event
          </button>
        </div>
      </section>

      {/* 4 Interactive Organizer Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & LIFECYCLE CONTROL */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Lifecycle Switcher Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Event Lifecycle Control
              </h2>
              <p className="text-xs text-slate-500">
                Transition event state in real time across Participant &amp; Stage
                Mode tabs.
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {LIFECYCLE_STEPS.map((status, idx) => {
                const isSelected = activeEvent.status === status;
                return (
                  <React.Fragment key={status}>
                    <button
                      type="button"
                      onClick={() => updateEventStatus(activeEvent.id, status)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                        isSelected
                          ? status === 'Live Now'
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : status === 'Completed'
                              ? 'bg-slate-800 text-white shadow-xs'
                              : 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      {status}
                    </button>
                    {idx < LIFECYCLE_STEPS.length - 1 && (
                      <span className="text-xs text-slate-300">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </section>

          {/* 4 Live KPI Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Total Registered</span>
                <Users className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2.5 text-2xl font-semibold text-slate-900">
                {registeredList.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                of {activeEvent.capacity} capacity
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Checked-In Count &amp; %</span>
                <UserCheck className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2.5 text-2xl font-semibold text-slate-900">
                {checkedInCount}{' '}
                <span className="text-sm font-semibold text-emerald-600">
                  ({checkedInPct}%)
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {registeredList.length - checkedInCount} pending arrival
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Waitlisted Count</span>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2.5 text-2xl font-semibold text-slate-900">
                {waitlistedList.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {activeEvent.features.autoWaitlist
                  ? 'Auto-promotion active'
                  : 'Standard waitlist'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Active Engagement</span>
                <Activity className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2.5 text-2xl font-semibold text-slate-900">
                {activeEngagementCount}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {totalPollVotes} votes · {activeEvent.questions.length} Q&amp;A
              </p>
            </div>
          </section>

          {/* Enabled Modules Summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Active Scale Modules ({activeEvent.scale} Preset)
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(activeEvent.features).map(([key, enabled]) => (
                <span
                  key={key}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    enabled
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-slate-100 text-slate-400 line-through'
                  }`}
                >
                  {key}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SCHEDULE MANAGER */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sessions List */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Event Schedule ({activeEvent.schedule.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Tracks: {activeEvent.tracks.join(', ')}
                </p>
              </div>
            </div>

            {activeEvent.schedule.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No sessions scheduled yet. Add your first session on the right.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeEvent.schedule.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          {session.track}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {session.startTime} – {session.endTime}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {session.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {session.speaker}
                        {session.speakerRole ? ` · ${session.speakerRole}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteSession(activeEvent.id, session.id)}
                      aria-label={`Delete ${session.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Add New Session Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900">
              Add New Session
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Updates sync immediately to Participant schedules.
            </p>

            <form onSubmit={handleAddSession} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Session Title *
                </label>
                <input
                  type="text"
                  required
                  value={sesTitle}
                  onChange={(e) => setSesTitle(e.target.value)}
                  placeholder="e.g. Building Local-First Sync Engines"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={sesStart}
                    onChange={(e) => setSesStart(e.target.value)}
                    placeholder="3:15 PM"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    End Time
                  </label>
                  <input
                    type="text"
                    value={sesEnd}
                    onChange={(e) => setSesEnd(e.target.value)}
                    placeholder="4:00 PM"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Speaker
                </label>
                <input
                  type="text"
                  value={sesSpeaker}
                  onChange={(e) => setSesSpeaker(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Track / Hall
                </label>
                <input
                  type="text"
                  value={sesTrack}
                  onChange={(e) => setSesTrack(e.target.value)}
                  placeholder="e.g. Hall A or Main Room"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add Session
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 3: ATTENDEE & SMART QR CHECK-IN DESK */}
      {activeTab === 'attendees' && (
        <div className="space-y-5">
          {/* Quick QR Check-In + Search & Filter */}
          <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:grid-cols-12">
            <form
              onSubmit={handleQrCheckIn}
              className="flex flex-col gap-2 sm:flex-row lg:col-span-5"
            >
              <div className="relative flex-1">
                <QrCode className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-indigo-600" />
                <input
                  type="text"
                  value={qrTicketInput}
                  onChange={(e) => setQrTicketInput(e.target.value)}
                  placeholder="Quick QR Check-In (e.g. TKT-101, TN-2026-007)"
                  className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                QR Check-In
              </button>
            </form>

            <div className="flex flex-col gap-2 sm:flex-row lg:col-span-7">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search attendees by name, company, or ticket ID..."
                  className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                {(['All', 'Registered', 'Checked-In', 'Waitlisted'] as const).map(
                  (filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        statusFilter === filter
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {filter}
                    </button>
                  )
                )}
              </div>
            </div>
          </section>

          {/* Desk Feedback Banner */}
          {deskFeedback && (
            <div
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                deskFeedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : deskFeedback.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-800'
              }`}
            >
              <span>{deskFeedback.text}</span>
              <button
                type="button"
                onClick={() => setDeskFeedback(null)}
                className="text-xs font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Attendee Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {filteredAttendees.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No attendees match your current search or filter.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAttendees.map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {att.name}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_STYLES[att.registrationStatus]
                          }`}
                        >
                          {att.registrationStatus}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {att.ticketCode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {att.role} · {att.company} · {att.email}
                        {att.checkedInAt ? ` · Checked in at ${att.checkedInAt}` : ''}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleAttendeeCheckIn(activeEvent.id, att.id)
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          att.checkedIn
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                            : 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {att.checkedIn ? 'Checked In' : 'Check In'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCancelRegistration(att.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                        Cancel Registration
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: LIVE ENGAGEMENT (BROADCASTS, POLLS, Q&A MODERATION) */}
      {activeTab === 'engagement' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Broadcast & Poll Controls */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Broadcast Alerts
                </h2>
              </div>
              <form onSubmit={handleSendBroadcast} className="space-y-3">
                <input
                  type="text"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="Announce to Participant & Stage Mode..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={broadcastPriority}
                    onChange={(e) =>
                      setBroadcastPriority(e.target.value as 'info' | 'urgent')
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
                  >
                    <option value="info">Standard Info</option>
                    <option value="urgent">Urgent Alert</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
                  >
                    Send Broadcast
                  </button>
                </div>
              </form>

              {activeEvent.broadcasts.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  {activeEvent.broadcasts.map((bc) => (
                    <div
                      key={bc.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700"
                    >
                      <span className="truncate">{bc.message}</span>
                      <button
                        type="button"
                        onClick={() => clearBroadcast(activeEvent.id, bc.id)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Live Poll Control
                  </h2>
                </div>
                {activePoll && (
                  <button
                    type="button"
                    onClick={() => closePoll(activeEvent.id, activePoll.id)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Close Poll
                  </button>
                )}
              </div>

              {activePoll ? (
                <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-sm font-medium text-slate-900">
                    {activePoll.question}
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {activePoll.options.map((opt) => (
                      <div
                        key={opt.id}
                        className="flex items-center justify-between text-xs text-slate-600"
                      >
                        <span>{opt.label}</span>
                        <span className="font-semibold text-slate-900">
                          {opt.votes} votes
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLaunchPoll} className="space-y-2.5">
                  <input
                    type="text"
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="Poll question..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOpt1}
                    onChange={(e) => setPollOpt1(e.target.value)}
                    placeholder="Option 1"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOpt2}
                    onChange={(e) => setPollOpt2(e.target.value)}
                    placeholder="Option 2"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOpt3}
                    onChange={(e) => setPollOpt3(e.target.value)}
                    placeholder="Option 3 (optional)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Launch Live Poll
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Q&A Moderation */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Audience Q&amp;A Moderation ({activeEvent.questions.length})
              </h2>
            </div>

            {activeEvent.questions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No questions submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {[...activeEvent.questions]
                  .sort((a, b) => b.upvotes - a.upvotes)
                  .map((q) => (
                    <div
                      key={q.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-900">
                          {q.text}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{q.authorName}</span>
                          {q.track && <span>· {q.track}</span>}
                          <span className="inline-flex items-center gap-0.5 font-semibold text-indigo-600">
                            <ArrowBigUp className="h-3.5 w-3.5" />
                            {q.upvotes}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          toggleQuestionAnswered(activeEvent.id, q.id)
                        }
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          q.answered
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {q.answered ? 'Answered' : 'Mark Answered'}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 1-Minute Event Creation Modal */}
      <CreateEventModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </main>
  );
};
