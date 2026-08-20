import { useEffect } from 'react';
import AppShell from './components/AppShell';
import Dashboard from './features/Dashboard';
import Focus from './features/Focus';
import Onboarding from './features/Onboarding';
import Summary from './features/Summary';
import { todayKey } from './lib/date';
import { burstConfetti, playCompletionSound } from './lib/effects';
import { useFocusFlowStore } from './store/useFocusFlowStore';

function ActiveView() {
  const view = useFocusFlowStore((state) => state.view);
  if (view === 'focus') return <Focus />;
  if (view === 'summary') return <Summary />;
  return <Dashboard />;
}

export default function App() {
  const hasOnboarded = useFocusFlowStore((state) => state.hasOnboarded);
  const todayScore = useFocusFlowStore((state) => state.dailyLogs[todayKey()]?.focusScore || 0);
  const lastCelebratedScore = useFocusFlowStore((state) => state.lastCelebratedScore);
  const markScoreCelebrated = useFocusFlowStore((state) => state.markScoreCelebrated);

  useEffect(() => {
    if (todayScore >= 80 && lastCelebratedScore < 80) {
      burstConfetti();
      playCompletionSound();
      markScoreCelebrated(todayScore);
    }
  }, [lastCelebratedScore, markScoreCelebrated, todayScore]);

  if (!hasOnboarded) return <Onboarding />;

  return (
    <AppShell>
      <ActiveView />
    </AppShell>
  );
}
