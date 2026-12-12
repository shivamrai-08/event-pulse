import React from 'react';
import { ArrowBigUp, BarChart3, Radio, Users } from 'lucide-react';
import { useEventPulse } from '../context/EventPulseContext';

export const StageModePage: React.FC = () => {
  const { activeEvent } = useEventPulse();

  const activePoll = activeEvent.polls.find((p) => p.isActive);
  const totalVotes = activePoll
    ? activePoll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0;
  const checkedInCount = activeEvent.attendees.filter((a) => a.checkedIn).length;
  const latestBroadcast = activeEvent.broadcasts[0];
  const topQuestions = [...activeEvent.questions]
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, 4);

  return (
    <div className="min-h-[calc(100vh-57px)] bg-slate-950 text-slate-50">
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
        {/* Stage Header */}
        <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {activeEvent.status}
              </span>
              <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                Stage Projector View
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {activeEvent.title}
            </h1>
            <p className="mt-1 text-base text-slate-400">
              {activeEvent.location} · {activeEvent.date}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 px-5 py-3">
            <Users className="h-5 w-5 text-indigo-400" />
            <div>
              <p className="text-xs text-slate-400">Checked In</p>
              <p className="text-xl font-bold text-white">
                {checkedInCount} / {activeEvent.attendees.length}
              </p>
            </div>
          </div>
        </section>

        {/* Live Broadcast Ticker */}
        {latestBroadcast && (
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-6 py-4">
            <p className="text-xs font-semibold tracking-wider text-indigo-300 uppercase">
              Live Announcement
            </p>
            <p className="mt-1 text-lg font-medium text-white">
              {latestBroadcast.message}
            </p>
          </div>
        )}

        {/* Projector Two-Column Layout */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Live Poll Results */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-400">
                <BarChart3 className="h-5 w-5" />
                <h2 className="text-sm font-semibold tracking-wider uppercase">
                  Live Audience Poll
                </h2>
              </div>
              {activePoll && (
                <span className="text-xs text-slate-400">
                  {totalVotes} total votes
                </span>
              )}
            </div>

            {activePoll ? (
              <div className="mt-5 space-y-5">
                <p className="text-xl font-semibold text-white">
                  {activePoll.question}
                </p>
                <div className="space-y-4">
                  {activePoll.options.map((opt) => {
                    const pct =
                      totalVotes > 0
                        ? Math.round((opt.votes / totalVotes) * 100)
                        : 0;
                    return (
                      <div key={opt.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-200">
                            {opt.label}
                          </span>
                          <span className="font-semibold text-indigo-300">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-6 text-slate-400">
                Waiting for the organizer to launch a live poll.
              </p>
            )}
          </div>

          {/* Top Audience Questions */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-6">
            <h2 className="text-sm font-semibold tracking-wider text-emerald-400 uppercase">
              Top Audience Questions
            </h2>
            <div className="mt-5 space-y-3">
              {topQuestions.map((q) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div>
                    <p className="text-base font-medium text-slate-100">
                      {q.text}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {q.authorName}
                      {q.track ? ` · ${q.track}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-emerald-400">
                    <ArrowBigUp className="h-4 w-4" />
                    {q.upvotes}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
