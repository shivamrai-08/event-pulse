import { useState } from 'react';
import { TopNav } from './components/TopNav';
import { EventPulseProvider } from './context/EventPulseContext';
import { OrganizerPage } from './pages/OrganizerPage';
import { ParticipantPage } from './pages/ParticipantPage';
import { StageModePage } from './pages/StageModePage';
import { VerifyCertPage } from './pages/VerifyCertPage';
import type { AppView } from './types/event';

function EventPulseShell() {
  const [activeView, setActiveView] = useState<AppView>('organizer');

  return (
    <div
      className={`min-h-screen transition-colors ${
        activeView === 'stage' ? 'bg-slate-950' : 'bg-slate-50'
      }`}
    >
      <TopNav activeView={activeView} onChangeView={setActiveView} />
      {activeView === 'organizer' && <OrganizerPage />}
      {activeView === 'participant' && <ParticipantPage />}
      {activeView === 'stage' && <StageModePage />}
      {activeView === 'verify' && <VerifyCertPage />}
    </div>
  );
}

export function App() {
  return (
    <EventPulseProvider>
      <EventPulseShell />
    </EventPulseProvider>
  );
}

export default App;
