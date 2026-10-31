import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

/** Light, dark, or follow the operating system. Stored per browser, like the previous theme choice. */
export type AppearanceMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'kontrol.appearance.v2';
const LEGACY_KEY = 'kontrol.appearance.v1';
const LEGACY_THEME_KEY = 'kontrol.theme';
const LEGACY_LIGHT_VIBES = new Set(['daylight', 'paper']);
const EVENT_NAME = 'kontrol:appearance-change';
const MODES: AppearanceMode[] = ['system', 'light', 'dark'];

function readMode(): AppearanceMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && MODES.includes(saved as AppearanceMode)) return saved as AppearanceMode;
    // Carry an earlier "vibe" choice over as its light or dark mode.
    const legacy = localStorage.getItem(LEGACY_KEY);
    const vibe = legacy ? (JSON.parse(legacy) as { vibe?: string }).vibe : localStorage.getItem(LEGACY_THEME_KEY);
    if (vibe) return LEGACY_LIGHT_VIBES.has(vibe) ? 'light' : 'dark';
  } catch { /* Storage can be unavailable; fall back to the system setting. */ }
  return 'system';
}

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

function applyMode(mode: AppearanceMode) {
  const root = document.documentElement;
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  root.removeAttribute('data-surface');
  root.removeAttribute('data-backdrop');
}

export function useAppearance() {
  const [mode, setModeState] = useState<AppearanceMode>(() => {
    const initial = readMode();
    applyMode(initial);
    return initial;
  });
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    applyMode(mode);
    try { localStorage.setItem(STORAGE_KEY, mode); } catch { /* Keep the in-memory choice. */ }
  }, [mode]);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => setSystemDark(query.matches);
    query?.addEventListener('change', onChange);
    const onCustom = (event: Event) => {
      const next = (event as CustomEvent<AppearanceMode>).detail;
      if (MODES.includes(next)) setModeState(next);
    };
    window.addEventListener(EVENT_NAME, onCustom);
    return () => { query?.removeEventListener('change', onChange); window.removeEventListener(EVENT_NAME, onCustom); };
  }, []);

  function setMode(next: AppearanceMode) {
    setModeState(next);
    window.dispatchEvent(new CustomEvent<AppearanceMode>(EVENT_NAME, { detail: next }));
  }

  const resolved: 'light' | 'dark' = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
  return { mode, resolved, setMode, toggle: () => setMode(resolved === 'dark' ? 'light' : 'dark') };
}

export function ThemeToggle() {
  const { resolved, toggle } = useAppearance();
  const label = resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return <button type="button" className="icon-button topbar-icon" onClick={toggle} aria-label={label} title={label}>
    {resolved === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
  </button>;
}

export function AppearanceSettings() {
  const { mode, setMode } = useAppearance();
  const options: { id: AppearanceMode; label: string; icon: typeof Sun }[] = [
    { id: 'system', label: 'System', icon: Monitor },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
  ];
  return <section className="panel appearance-settings" aria-labelledby="appearance-title">
    <div className="section-title"><div>
      <h2 id="appearance-title">Appearance</h2>
      <p className="muted">Follow your Mac’s setting, or keep Kontrol light or dark. Saved in this browser.</p>
    </div></div>
    <div className="segmented" role="radiogroup" aria-label="Color mode">
      {options.map(option => <button key={option.id} type="button" role="radio" aria-checked={mode === option.id}
        className={mode === option.id ? 'active' : ''} onClick={() => setMode(option.id)}>
        <option.icon size={15} aria-hidden="true" />{option.label}
      </button>)}
    </div>
  </section>;
}
