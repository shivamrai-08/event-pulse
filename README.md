# EventPulse

**EventPulse** is a modern, real-time Event Management System built with **React, TypeScript, Vite, Tailwind CSS, and Lucide React**. Designed with a crisp Luma/Linear-inspired SaaS aesthetic, EventPulse supports events of every scale—from intimate 40-person workshops to 500+ attendee multi-track summits—with **instant cross-tab state synchronization** via the browser `BroadcastChannel` API and `localStorage`.

---

## Key Features

### Organizer Command Center
- **Overview & Lifecycle Control**: Switch event status in real time (`Upcoming` → `Live Now` → `Completed`), view Scale & Capacity badges, and track 4 live KPIs (Total Registered, Checked-In Count & %, Waitlisted Count, and Active Engagement).
- **1-Minute Event Creation Modal**: Pick from 3 modular scale presets (**Small 20–50**, **Medium 50–300**, **Large 300+**) that auto-configure features, or toggle any of the 11 modules manually.
- **Schedule Manager**: View sessions by track/hall, add new sessions on the fly, and remove sessions cleanly.
- **Attendee & Smart QR Check-In Desk**: Search and filter attendees (`Registered`, `Checked-In`, `Waitlisted`), check attendees in via **Quick QR Check-In** (e.g., `TKT-101`, `TN-2026-007`) or 1-click buttons, and cancel registrations with **automatic waitlist promotion**.
- **Live Engagement**: Launch and close live audience polls, send standard or urgent broadcast alerts, and moderate Q&A questions.

### Participant Hub
- **Live Broadcast Banner**: Receive instant organizer announcements without refreshing.
- **Interactive Live Polls**: Vote in real time and watch percentage bars update live.
- **Schedule & Q&A**: Browse multi-track schedules, submit questions, and upvote top audience questions.

### Stage Mode (Projector View)
- **Dedicated Dark Mode**: High-contrast `slate-950` projector layout tailored for big screens.
- **Live Telemetry**: Displays active broadcast announcements, real-time poll results, checked-in counts, and top-upvoted Q&A questions.

### Certificate Verification
- **Verify Cert**: Instant credential verification by Certificate ID (e.g., `CERT-TN-2026-001`) or Ticket Code.

---

## Real-Time Cross-Tab Sync

EventPulse uses a centralized React Context store (`EventPulseProvider`) backed by `localStorage` and `BroadcastChannel('eventpulse_sync')`. Open `http://localhost:5173` in two browser tabs—for example, **Organizer** in one tab and **Participant** or **Stage Mode** in the other—and any update (check-ins, polls, broadcasts, Q&A, or lifecycle transitions) syncs **instantly** across tabs.

---

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React
- **State & Sync**: React Context + `localStorage` + `BroadcastChannel` API

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```
