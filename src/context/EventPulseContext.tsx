import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SEED_STATE } from '../data/seedData';
import type {
  EventFeatures,
  EventItem,
  EventPulseState,
  EventScale,
  EventStatus,
  LivePoll,
  ScheduleSession,
} from '../types/event';

const STORAGE_KEY = 'eventpulse_state_v1';
const CHANNEL_NAME = 'eventpulse_sync';

interface SyncMessage {
  type: 'STATE_UPDATE';
  payload: EventPulseState;
  senderId: string;
}

export interface CreateEventInput {
  title: string;
  date: string;
  location: string;
  capacity: number;
  tagline: string;
  scale: EventScale;
  features: EventFeatures;
}

export interface AddSessionInput {
  title: string;
  startTime: string;
  endTime: string;
  speaker: string;
  speakerRole?: string;
  track: string;
  description?: string;
}

interface CheckInResult {
  ok: boolean;
  message: string;
  attendeeName?: string;
}

interface CancelResult {
  removedName?: string;
  promotedName?: string;
}

interface EventPulseContextValue {
  state: EventPulseState;
  activeEvent: EventItem;
  setActiveEvent: (eventId: string) => void;
  createEvent: (input: CreateEventInput) => void;
  updateEventStatus: (eventId: string, status: EventStatus) => void;
  addSession: (eventId: string, input: AddSessionInput) => void;
  deleteSession: (eventId: string, sessionId: string) => void;
  toggleAttendeeCheckIn: (eventId: string, attendeeId: string) => void;
  checkInByTicketCode: (eventId: string, ticketCode: string) => CheckInResult;
  cancelRegistration: (eventId: string, attendeeId: string) => CancelResult;
  launchPoll: (eventId: string, question: string, options: string[]) => void;
  votePoll: (eventId: string, pollId: string, optionId: string) => void;
  closePoll: (eventId: string, pollId: string) => void;
  sendBroadcast: (
    eventId: string,
    message: string,
    priority?: 'info' | 'urgent'
  ) => void;
  clearBroadcast: (eventId: string, broadcastId: string) => void;
  addQuestion: (
    eventId: string,
    authorName: string,
    text: string,
    track?: string
  ) => void;
  upvoteQuestion: (eventId: string, questionId: string) => void;
  toggleQuestionAnswered: (eventId: string, questionId: string) => void;
  resetDemo: () => void;
  verifyCertificate: (certId: string) => {
    valid: boolean;
    event?: EventItem;
    attendeeName?: string;
    attendeeRole?: string;
    company?: string;
    ticketCode?: string;
  };
}

const EventPulseContext = createContext<EventPulseContextValue | null>(null);

function loadInitialState(): EventPulseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as EventPulseState;
    if (
      parsed &&
      Array.isArray(parsed.events) &&
      parsed.events.length > 0 &&
      typeof parsed.activeEventId === 'string' &&
      parsed.events.every(
        (e) =>
          e.features &&
          e.attendees.every((a) => typeof a.registrationStatus === 'string')
      )
    ) {
      return parsed;
    }
    return SEED_STATE;
  } catch {
    return SEED_STATE;
  }
}

export const EventPulseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<EventPulseState>(loadInitialState);
  const stateRef = useRef<EventPulseState>(state);
  stateRef.current = state;

  const tabIdRef = useRef<string>('');
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (!tabIdRef.current) {
      tabIdRef.current =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `tab-${Math.random().toString(36).slice(2, 10)}`;
    }

    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;

      channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        const msg = event.data;
        if (
          msg?.type === 'STATE_UPDATE' &&
          msg.senderId !== tabIdRef.current &&
          msg.payload
        ) {
          setState(msg.payload);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as EventPulseState;
          if (parsed?.events) {
            setState(parsed);
          }
        } catch {
          // Ignore malformed storage updates
        }
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  const commitState = useCallback(
    (updater: (prev: EventPulseState) => EventPulseState) => {
      setState((prev) => {
        const nextBase = updater(prev);
        const next: EventPulseState = {
          ...nextBase,
          lastSyncedAt: new Date().toISOString(),
        };

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }

        if (channelRef.current) {
          const message: SyncMessage = {
            type: 'STATE_UPDATE',
            payload: next,
            senderId: tabIdRef.current,
          };
          channelRef.current.postMessage(message);
        }

        return next;
      });
    },
    []
  );

  const updateEvent = useCallback(
    (eventId: string, updater: (evt: EventItem) => EventItem) => {
      commitState((prev) => ({
        ...prev,
        events: prev.events.map((evt) =>
          evt.id === eventId ? updater(evt) : evt
        ),
      }));
    },
    [commitState]
  );

  const setActiveEvent = useCallback(
    (eventId: string) => {
      commitState((prev) => ({
        ...prev,
        activeEventId: eventId,
      }));
    },
    [commitState]
  );

  const createEvent = useCallback(
    (input: CreateEventInput) => {
      const id = `evt-${Date.now()}`;
      const tracks = input.features.multiTrack
        ? ['Hall A', 'Hall B']
        : ['Main Room'];
      const newEvent: EventItem = {
        id,
        title: input.title.trim(),
        tagline:
          input.tagline.trim() ||
          'Live interactive event powered by EventPulse.',
        date: input.date.trim() || 'Upcoming · TBD',
        location: input.location.trim() || 'San Francisco / Hybrid',
        capacity: Math.max(1, Number(input.capacity) || 50),
        scale: input.scale,
        status: 'Upcoming',
        features: { ...input.features },
        tracks,
        schedule: [
          {
            id: `ses-${Date.now()}`,
            title: 'Opening Welcome & Kickoff',
            speaker: 'Event Host',
            speakerRole: 'Organizer',
            startTime: '10:00 AM',
            endTime: '10:30 AM',
            track: tracks[0],
            description: 'Doors open, attendee check-in, and opening remarks.',
          },
        ],
        attendees: [],
        polls: [],
        questions: [],
        broadcasts: [],
      };

      commitState((prev) => ({
        ...prev,
        events: [newEvent, ...prev.events],
        activeEventId: id,
      }));
    },
    [commitState]
  );

  const updateEventStatus = useCallback(
    (eventId: string, status: EventStatus) => {
      updateEvent(eventId, (evt) => ({ ...evt, status }));
    },
    [updateEvent]
  );

  const addSession = useCallback(
    (eventId: string, input: AddSessionInput) => {
      if (!input.title.trim()) return;
      const trackName = input.track.trim() || 'Main Room';
      const newSession: ScheduleSession = {
        id: `ses-${Date.now()}`,
        title: input.title.trim(),
        speaker: input.speaker.trim() || 'TBA',
        speakerRole: input.speakerRole?.trim() || 'Speaker',
        startTime: input.startTime.trim() || 'TBD',
        endTime: input.endTime.trim() || 'TBD',
        track: trackName,
        description: input.description?.trim() || '',
      };

      updateEvent(eventId, (evt) => ({
        ...evt,
        tracks: evt.tracks.includes(trackName)
          ? evt.tracks
          : [...evt.tracks, trackName],
        schedule: [...evt.schedule, newSession],
      }));
    },
    [updateEvent]
  );

  const deleteSession = useCallback(
    (eventId: string, sessionId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        schedule: evt.schedule.filter((s) => s.id !== sessionId),
      }));
    },
    [updateEvent]
  );

  const toggleAttendeeCheckIn = useCallback(
    (eventId: string, attendeeId: string) => {
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      updateEvent(eventId, (evt) => ({
        ...evt,
        attendees: evt.attendees.map((att) => {
          if (att.id !== attendeeId) return att;
          const nextCheckedIn = !att.checkedIn;
          return {
            ...att,
            checkedIn: nextCheckedIn,
            registrationStatus: nextCheckedIn ? 'Checked-In' : 'Registered',
            checkedInAt: nextCheckedIn ? nowTime : undefined,
          };
        }),
      }));
    },
    [updateEvent]
  );

  const checkInByTicketCode = useCallback(
    (eventId: string, ticketCode: string): CheckInResult => {
      const normalized = ticketCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a valid ticket ID.' };
      }

      const evt = stateRef.current.events.find((e) => e.id === eventId);
      if (!evt) {
        return { ok: false, message: 'Event not found.' };
      }

      const target = evt.attendees.find(
        (a) => a.ticketCode.toUpperCase() === normalized
      );

      if (!target) {
        return {
          ok: false,
          message: `No attendee found with Ticket ID "${normalized}".`,
        };
      }

      if (target.checkedIn) {
        return {
          ok: true,
          attendeeName: target.name,
          message: `${target.name} (${target.ticketCode}) is already checked in.`,
        };
      }

      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      updateEvent(eventId, (curr) => ({
        ...curr,
        attendees: curr.attendees.map((att) =>
          att.id === target.id
            ? {
                ...att,
                checkedIn: true,
                registrationStatus: 'Checked-In',
                checkedInAt: nowTime,
              }
            : att
        ),
      }));

      return {
        ok: true,
        attendeeName: target.name,
        message: `Checked in ${target.name} (${target.ticketCode}) at ${nowTime}.`,
      };
    },
    [updateEvent]
  );

  const cancelRegistration = useCallback(
    (eventId: string, attendeeId: string): CancelResult => {
      const evt = stateRef.current.events.find((e) => e.id === eventId);
      if (!evt) return {};

      const target = evt.attendees.find((a) => a.id === attendeeId);
      if (!target) return {};

      const wasOccupyingSpot = target.registrationStatus !== 'Waitlisted';
      const remaining = evt.attendees.filter((a) => a.id !== attendeeId);
      const firstWaitlisted = wasOccupyingSpot
        ? remaining.find((a) => a.registrationStatus === 'Waitlisted')
        : undefined;

      updateEvent(eventId, (curr) => {
        const filtered = curr.attendees.filter((a) => a.id !== attendeeId);
        if (!wasOccupyingSpot) {
          return { ...curr, attendees: filtered };
        }
        let promoted = false;
        return {
          ...curr,
          attendees: filtered.map((att) => {
            if (!promoted && att.registrationStatus === 'Waitlisted') {
              promoted = true;
              return {
                ...att,
                registrationStatus: 'Registered',
                checkedIn: false,
              };
            }
            return att;
          }),
        };
      });

      return {
        removedName: target.name,
        promotedName: firstWaitlisted?.name,
      };
    },
    [updateEvent]
  );

  const launchPoll = useCallback(
    (eventId: string, question: string, options: string[]) => {
      const trimmedOptions = options
        .map((o) => o.trim())
        .filter((o) => o.length > 0);
      if (!question.trim() || trimmedOptions.length < 2) return;

      const newPoll: LivePoll = {
        id: `poll-${Date.now()}`,
        question: question.trim(),
        isActive: true,
        createdAt: new Date().toISOString(),
        options: trimmedOptions.map((label, idx) => ({
          id: `opt-${Date.now()}-${idx}`,
          label,
          votes: 0,
        })),
      };

      updateEvent(eventId, (evt) => ({
        ...evt,
        polls: [
          newPoll,
          ...evt.polls.map((p) => ({ ...p, isActive: false })),
        ],
      }));
    },
    [updateEvent]
  );

  const votePoll = useCallback(
    (eventId: string, pollId: string, optionId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        polls: evt.polls.map((poll) =>
          poll.id === pollId
            ? {
                ...poll,
                options: poll.options.map((opt) =>
                  opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
                ),
              }
            : poll
        ),
      }));
    },
    [updateEvent]
  );

  const closePoll = useCallback(
    (eventId: string, pollId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        polls: evt.polls.map((poll) =>
          poll.id === pollId ? { ...poll, isActive: false } : poll
        ),
      }));
    },
    [updateEvent]
  );

  const sendBroadcast = useCallback(
    (
      eventId: string,
      message: string,
      priority: 'info' | 'urgent' = 'info'
    ) => {
      if (!message.trim()) return;
      updateEvent(eventId, (evt) => ({
        ...evt,
        broadcasts: [
          {
            id: `bc-${Date.now()}`,
            message: message.trim(),
            priority,
            createdAt: new Date().toISOString(),
          },
          ...evt.broadcasts,
        ],
      }));
    },
    [updateEvent]
  );

  const clearBroadcast = useCallback(
    (eventId: string, broadcastId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        broadcasts: evt.broadcasts.filter((b) => b.id !== broadcastId),
      }));
    },
    [updateEvent]
  );

  const addQuestion = useCallback(
    (eventId: string, authorName: string, text: string, track?: string) => {
      if (!text.trim()) return;
      updateEvent(eventId, (evt) => ({
        ...evt,
        questions: [
          {
            id: `q-${Date.now()}`,
            authorName: authorName.trim() || 'Anonymous Attendee',
            text: text.trim(),
            upvotes: 1,
            answered: false,
            track: track || evt.tracks[0],
            createdAt: new Date().toISOString(),
          },
          ...evt.questions,
        ],
      }));
    },
    [updateEvent]
  );

  const upvoteQuestion = useCallback(
    (eventId: string, questionId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        questions: evt.questions.map((q) =>
          q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q
        ),
      }));
    },
    [updateEvent]
  );

  const toggleQuestionAnswered = useCallback(
    (eventId: string, questionId: string) => {
      updateEvent(eventId, (evt) => ({
        ...evt,
        questions: evt.questions.map((q) =>
          q.id === questionId ? { ...q, answered: !q.answered } : q
        ),
      }));
    },
    [updateEvent]
  );

  const resetDemo = useCallback(() => {
    commitState(() => SEED_STATE);
  }, [commitState]);

  const verifyCertificate = useCallback(
    (certId: string) => {
      const normalized = certId.trim().toUpperCase();
      if (!normalized) return { valid: false };

      for (const evt of state.events) {
        const match = evt.attendees.find(
          (a) =>
            a.certificateId?.toUpperCase() === normalized ||
            a.ticketCode.toUpperCase() === normalized
        );
        if (match) {
          return {
            valid: true,
            event: evt,
            attendeeName: match.name,
            attendeeRole: match.role,
            company: match.company,
            ticketCode: match.ticketCode,
          };
        }
      }
      return { valid: false };
    },
    [state.events]
  );

  const activeEvent = useMemo(() => {
    return (
      state.events.find((e) => e.id === state.activeEventId) || state.events[0]
    );
  }, [state.events, state.activeEventId]);

  const value = useMemo<EventPulseContextValue>(
    () => ({
      state,
      activeEvent,
      setActiveEvent,
      createEvent,
      updateEventStatus,
      addSession,
      deleteSession,
      toggleAttendeeCheckIn,
      checkInByTicketCode,
      cancelRegistration,
      launchPoll,
      votePoll,
      closePoll,
      sendBroadcast,
      clearBroadcast,
      addQuestion,
      upvoteQuestion,
      toggleQuestionAnswered,
      resetDemo,
      verifyCertificate,
    }),
    [
      state,
      activeEvent,
      setActiveEvent,
      createEvent,
      updateEventStatus,
      addSession,
      deleteSession,
      toggleAttendeeCheckIn,
      checkInByTicketCode,
      cancelRegistration,
      launchPoll,
      votePoll,
      closePoll,
      sendBroadcast,
      clearBroadcast,
      addQuestion,
      upvoteQuestion,
      toggleQuestionAnswered,
      resetDemo,
      verifyCertificate,
    ]
  );

  return (
    <EventPulseContext.Provider value={value}>
      {children}
    </EventPulseContext.Provider>
  );
};

export function useEventPulse(): EventPulseContextValue {
  const ctx = useContext(EventPulseContext);
  if (!ctx) {
    throw new Error('useEventPulse must be used within an EventPulseProvider');
  }
  return ctx;
}
