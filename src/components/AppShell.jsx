import { useState } from 'react';
import Icon from './Icon';
import Modal from './Modal';
import { useFocusFlowStore } from '../store/useFocusFlowStore';
import { isCloudDbConfigured } from '../lib/supabase';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'focus', label: 'Focus', icon: 'timer' },
  { id: 'summary', label: 'Summary', icon: 'insights' },
];

function Avatar() {
  return (
    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#172025] shadow-glow">
      <div className="h-8 w-8 rounded-full border border-cyan bg-[radial-gradient(circle,#00dce5_0%,#12252c_55%,#111316_100%)]" />
    </div>
  );
}

function NavButton({ item, compact = false }) {
  const view = useFocusFlowStore((state) => state.view);
  const setView = useFocusFlowStore((state) => state.setView);
  const active = view === item.id;

  return (
    <button
      type="button"
      onClick={() => setView(item.id)}
      className={`flex w-full items-center gap-stack-md rounded-xl px-stack-md py-stack-sm text-left transition ${
        active
          ? 'bg-primary-fixed/70 text-primary shadow-[0_0_20px_rgba(240,168,120,0.14)]'
          : 'text-on-surface-variant hover:bg-primary-fixed/35 hover:text-on-surface'
      }`}
    >
      <Icon name={item.icon} filled={active} className="text-2xl" />
      <span className={`${compact ? 'sr-only' : ''} text-base font-semibold`}>{item.label}</span>
    </button>
  );
}

export default function AppShell({ children }) {
  const setView = useFocusFlowStore((state) => state.setView);
  const startSession = useFocusFlowStore((state) => state.startSession);
  const selectedTaskId = useFocusFlowStore((state) => state.selectedTaskId);
  const exportData = useFocusFlowStore((state) => state.exportData);
  const importData = useFocusFlowStore((state) => state.importData);
  const resetData = useFocusFlowStore((state) => state.resetData);

  const [showDataModal, setShowDataModal] = useState(false);
  const [importStatus, setImportStatus] = useState('');

  const handleStart = () => {
    if (startSession(selectedTaskId)) setView('focus');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const success = importData(parsed);
        if (success) {
          setImportStatus('Data imported successfully!');
          setTimeout(() => setShowDataModal(false), 1200);
        } else {
          setImportStatus('Failed to parse backup file structure.');
        }
      } catch {
        setImportStatus('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-on-background">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#e9dfd3] bg-white/72 p-stack-md shadow-soft backdrop-blur-2xl md:flex">
        <div className="flex items-center gap-stack-sm">
          <Avatar />
          <div>
            <h1 className="font-display text-3xl font-bold leading-tight text-primary-fixed-dim">FocusFlow</h1>
            <p className="font-mono text-sm text-on-surface-variant">Level 42 Architect</p>
          </div>
        </div>

        <nav className="mt-12 flex flex-1 flex-col gap-unit">
          {navItems.map((item) => <NavButton key={item.id} item={item} />)}

          <button
            type="button"
            onClick={() => setShowDataModal(true)}
            className="flex w-full items-center gap-stack-md rounded-xl px-stack-md py-stack-sm text-left font-semibold text-on-surface-variant transition hover:bg-primary-fixed/35 hover:text-on-surface"
          >
            <Icon name="database" className="text-2xl" />
            <span>Database & Storage</span>
          </button>
        </nav>

        <div className="mb-4 rounded-xl border border-dashed border-[#e5dbcf] bg-white/40 p-3 text-xs text-on-surface-variant">
          <div className="flex items-center gap-2 font-semibold text-on-surface">
            <span className={`h-2.5 w-2.5 rounded-full ${isCloudDbConfigured ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {isCloudDbConfigured ? 'Cloud DB Active (Supabase)' : 'Local DB Active (Browser)'}
          </div>
          <p className="mt-1 text-[11px] text-on-surface-variant/80">
            {isCloudDbConfigured ? 'Syncing to Supabase PostgreSQL' : 'Instant offline persistence enabled'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="mt-auto rounded-lg bg-primary-fixed-dim px-5 py-4 text-center text-lg font-bold text-black transition hover:bg-primary-fixed active:scale-[0.98]"
        >
          Start Focus Session
        </button>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto px-5 py-6 md:px-container-padding md:py-container-padding scrollbar-subtle">
        <header className="mb-6 flex items-center justify-between md:hidden">
          <div>
            <h1 className="font-display text-3xl font-bold text-primary-fixed-dim">FocusFlow</h1>
            <p className="font-mono text-sm text-on-surface-variant">Level 42 Architect</p>
          </div>
          <button
            type="button"
            onClick={() => setShowDataModal(true)}
            className="rounded-xl border border-[#e5dbcf] bg-white/80 p-2 shadow-sm text-on-surface"
            title="Database & Settings"
          >
            <Icon name="database" className="text-xl" />
          </button>
        </header>

        {children}

        <nav className="fixed bottom-4 left-4 right-4 z-50 grid grid-cols-3 gap-2 rounded-2xl border border-[#e5dbcf] bg-white/86 p-2 shadow-soft backdrop-blur-xl md:hidden">
          {navItems.map((item) => <NavButton key={item.id} item={item} compact />)}
        </nav>
      </main>

      {showDataModal && (
        <Modal title="Database & Storage Settings" onClose={() => setShowDataModal(false)}>
          <div className="space-y-6">
            <div className="rounded-xl border border-cyan/30 bg-surface-variant/40 p-4">
              <h3 className="font-bold text-on-surface">Current Storage Engine</h3>
              <p className="mt-1 text-sm text-on-surface-variant">
                {isCloudDbConfigured
                  ? 'Connected to Supabase Cloud PostgreSQL Database. Your tasks and progress are automatically synchronized.'
                  : 'Operating on Browser Local Storage. Zero latency, 100% offline, persistent on this device.'}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-on-surface">Data Backup & Sync</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={exportData}
                  className="flex items-center gap-2 rounded-lg bg-primary-fixed-dim px-4 py-2.5 font-bold text-black transition hover:bg-primary-fixed"
                >
                  <Icon name="download" /> Export Backup (.json)
                </button>

                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#d8cdbf] bg-white px-4 py-2.5 font-bold text-on-surface transition hover:bg-surface-variant">
                  <Icon name="upload" /> Restore Data
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              {importStatus && <p className="text-sm font-semibold text-emerald-600">{importStatus}</p>}
            </div>

            <div className="border-t border-[#e5dbcf] pt-4">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to reset all data back to initial state?')) {
                    resetData();
                    setShowDataModal(false);
                  }
                }}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Reset Database to Factory Defaults
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
