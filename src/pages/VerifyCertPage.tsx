import React, { useState } from 'react';
import { Award, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useEventPulse } from '../context/EventPulseContext';

export const VerifyCertPage: React.FC = () => {
  const { verifyCertificate } = useEventPulse();
  const [query, setQuery] = useState('CERT-TN-2026-001');
  const [submittedCode, setSubmittedCode] = useState('CERT-TN-2026-001');

  const result = verifyCertificate(submittedCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedCode(query);
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Verify Event Certificate
            </h1>
            <p className="text-sm text-slate-500">
              Validate an attendee certificate ID or ticket code.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. CERT-TN-2026-001 or TN-2026-001"
              className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-9 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Verify
          </button>
        </form>

        {submittedCode.trim() && (
          <div className="mt-6">
            {result.valid && result.event ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-semibold">
                    Verified Authentic Credential
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">Recipient</dt>
                    <dd className="font-semibold text-slate-900">
                      {result.attendeeName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Role &amp; Company</dt>
                    <dd className="font-medium text-slate-800">
                      {result.attendeeRole}, {result.company}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Event</dt>
                    <dd className="font-medium text-slate-800">
                      {result.event.title}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Ticket Code</dt>
                    <dd className="font-mono text-slate-800">
                      {result.ticketCode}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-700">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>
                  No matching certificate or ticket found for{' '}
                  <span className="font-mono font-semibold">
                    {submittedCode}
                  </span>
                  .
                </span>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};
