import React, { useState } from 'react';
import { Check, Sparkles, Users, X } from 'lucide-react';
import { SCALE_FEATURE_PRESETS } from '../data/seedData';
import type { EventFeatures, EventScale } from '../types/event';
import { useEventPulse } from '../context/EventPulseContext';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SCALE_CARDS: {
  scale: EventScale;
  range: string;
  defaultCapacity: number;
  summary: string;
}[] = [
  {
    scale: 'Small',
    range: '20–50 guests',
    defaultCapacity: 40,
    summary: 'RSVP, Schedule, Q&A, Instant Cert',
  },
  {
    scale: 'Medium',
    range: '50–300 guests',
    defaultCapacity: 150,
    summary: '+ QR Check-in, Smart Connect, Live Polls',
  },
  {
    scale: 'Large',
    range: '300+ guests',
    defaultCapacity: 500,
    summary: '+ Multi-Track, Auto-Waitlist, Broadcasts, Stage Mode',
  },
];

const FEATURE_LABELS: { key: keyof EventFeatures; label: string }[] = [
  { key: 'rsvp', label: 'RSVP & Ticketing' },
  { key: 'schedule', label: 'Schedule' },
  { key: 'qna', label: 'Audience Q&A' },
  { key: 'instantCert', label: 'Instant Cert' },
  { key: 'qrCheckIn', label: 'QR Check-In' },
  { key: 'smartConnect', label: 'Smart Connect Networking' },
  { key: 'livePolls', label: 'Live Polls' },
  { key: 'multiTrack', label: 'Multi-Track (Hall A/B)' },
  { key: 'autoWaitlist', label: 'Auto-Waitlist' },
  { key: 'broadcastAlerts', label: 'Broadcast Alerts' },
  { key: 'stageMode', label: 'Stage Mode' },
];

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createEvent } = useEventPulse();

  const [scale, setScale] = useState<EventScale>('Medium');
  const [features, setFeatures] = useState<EventFeatures>({
    ...SCALE_FEATURE_PRESETS.Medium,
  });
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('Dec 24, 2026 · 10:00 AM – 4:00 PM');
  const [location, setLocation] = useState('San Francisco · Main Venue');
  const [capacity, setCapacity] = useState<number>(150);
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSelectScale = (nextScale: EventScale, defaultCap: number) => {
    setScale(nextScale);
    setFeatures({ ...SCALE_FEATURE_PRESETS[nextScale] });
    setCapacity(defaultCap);
  };

  const toggleFeature = (key: keyof EventFeatures) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createEvent({
      title,
      date,
      location,
      capacity,
      tagline: description,
      scale,
      features,
    });
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-event-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="create-event-title"
                className="text-base font-semibold text-slate-900"
              >
                Create New Event
              </h2>
              <p className="text-xs text-slate-500">
                Choose a scale preset and customize modules in under a minute.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Step 1: Scale Template Cards */}
          <div>
            <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              1. Select Event Scale Preset
            </label>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SCALE_CARDS.map((card) => {
                const selected = scale === card.scale;
                return (
                  <button
                    key={card.scale}
                    type="button"
                    onClick={() =>
                      handleSelectScale(card.scale, card.defaultCapacity)
                    }
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`text-sm font-semibold ${
                          selected ? 'text-indigo-700' : 'text-slate-900'
                        }`}
                      >
                        {card.scale}
                      </span>
                      {selected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Users className="h-3 w-3" />
                      {card.range}
                    </span>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                      {card.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modular Feature Checkboxes */}
          <div>
            <label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              2. Modular Features (Toggle Any ON/OFF)
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FEATURE_LABELS.map(({ key, label }) => {
                const enabled = features[key];
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      enabled
                        ? 'border-indigo-200 bg-indigo-50/50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleFeature(key)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="truncate">{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-4">
            <label className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
              3. Event Details
            </label>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Builders AI Demo Night"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Date &amp; Time
                </label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Venue
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief tagline or overview for attendees..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
