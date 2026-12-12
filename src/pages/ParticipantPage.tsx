import React, { useState } from 'react';
import {
  ArrowBigUp,
  Bell,
  Clock,
  MessageSquarePlus,
  Sparkles,
} from 'lucide-react';
import { useEventPulse } from '../context/EventPulseContext';

export const ParticipantPage: React.FC = () => {
  const { activeEvent, votePoll, addQuestion, upvoteQuestion } =
    useEventPulse();
  const [questionText, setQuestionText] = useState('');
  const [authorName, setAuthorName] = useState('');

  const activePoll = activeEvent.polls.find((p) => p.isActive);
  const totalVotes = activePoll
    ? activePoll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0;
  const latestBroadcast = activeEvent.broadcasts[0];

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    addQuestion(activeEvent.id, authorName || 'Attendee', questionText);
    setQuestionText('');
  };

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6">
      {/* Live Broadcast Banner */}
      {latestBroadcast && (
        <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 text-indigo-950">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <div className="text-sm">
            <span className="font-semibold">Organizer Broadcast: </span>
            <span>{latestBroadcast.message}</span>
          </div>
        </div>
      )}

      {/* Event Summary Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            <Sparkles className="h-3 w-3 text-indigo-600" />
            Participant Hub
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              activeEvent.status === 'Live Now'
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {activeEvent.status === 'Live Now' && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
            {activeEvent.status}
          </span>
        </div>
        <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {activeEvent.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{activeEvent.tagline}</p>
      </section>

      {/* Active Live Poll */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Live Poll
        </h2>
        {activePoll ? (
          <div className="mt-3 space-y-3">
            <p className="text-base font-medium text-slate-900">
              {activePoll.question}
            </p>
            <div className="space-y-2">
              {activePoll.options.map((opt) => {
                const pct =
                  totalVotes > 0
                    ? Math.round((opt.votes / totalVotes) * 100)
                    : 0;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      votePoll(activeEvent.id, activePoll.id, opt.id)
                    }
                    className="group relative w-full overflow-hidden rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left transition-colors hover:border-indigo-300"
                  >
                    <div
                      className="absolute inset-y-0 left-0 bg-indigo-50 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                    <div className="relative flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800 group-hover:text-indigo-700">
                        {opt.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {pct}% ({opt.votes})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            No active poll right now. Stay tuned!
          </p>
        )}
      </section>

      {/* Schedule Preview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Schedule ({activeEvent.tracks.join(' · ')})
        </h2>
        <div className="mt-3 divide-y divide-slate-100">
          {activeEvent.schedule.map((session) => (
            <div key={session.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600">
                  <Clock className="h-3.5 w-3.5" />
                  {session.startTime} – {session.endTime} · {session.track}
                </span>
                {session.isLive && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                    Live Now
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {session.title}
              </p>
              <p className="text-xs text-slate-500">
                {session.speaker} · {session.speakerRole}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Audience Q&A */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Audience Q&amp;A
        </h2>
        <form onSubmit={handleAskQuestion} className="mt-3 space-y-2.5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name (optional)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-44"
            />
            <input
              type="text"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask a question for the speaker..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Ask
            </button>
          </div>
        </form>

        <div className="mt-4 space-y-2.5">
          {[...activeEvent.questions]
            .sort((a, b) => b.upvotes - a.upvotes)
            .map((q) => (
              <div
                key={q.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{q.text}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {q.authorName}
                    {q.track ? ` · ${q.track}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => upvoteQuestion(activeEvent.id, q.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
                >
                  <ArrowBigUp className="h-4 w-4" />
                  {q.upvotes}
                </button>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
};
