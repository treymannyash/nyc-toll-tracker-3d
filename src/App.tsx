import React from 'react';
import { HeaderBar } from './components/HeaderBar';
import { LegalRiskStrip } from './components/LegalRiskStrip';
import { LockboxSankeyPane } from './components/LockboxSankeyPane';
import { Map3DPane } from './components/Map3DPane';
import { TimelineScrubber } from './components/TimelineScrubber';
import { AuditReceiptCard } from './components/AuditReceiptCard';
import { useTollStore } from './store/useTollStore';

export const App: React.FC = () => {
  const { mobileTab } = useTollStore();

  return (
    <div className="app-shell">
      <HeaderBar />
      <LegalRiskStrip />

      <main className="main-split">
        {/* Left Pane (~46%): Concept B "Lockbox Pressure Chamber" */}
        <section
          className={`pane-left ${mobileTab === 'map' ? 'mobile-hidden' : ''}`}
          aria-label="Lockbox Pressure Chamber and Financial Plumbing"
        >
          <LockboxSankeyPane />
        </section>

        {/* Right Pane (~54%): Concept A "Follow the Toll" 3D Five-Borough Map */}
        <section
          className={`pane-right ${mobileTab === 'plumbing' ? 'mobile-hidden' : ''}`}
          aria-label="3D Five-Borough Congestion Pricing Map"
        >
          <Map3DPane />
        </section>
      </main>

      <AuditReceiptCard />
      <TimelineScrubber />
    </div>
  );
};

export default App;
