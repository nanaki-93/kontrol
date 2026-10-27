import { useEffect, useState } from 'react';
import { Palette, Sparkles, Shuffle, Check, Layers, Grid, Sun, Moon, Terminal, Newspaper, Leaf, Flame, Waves, Zap } from 'lucide-react';

export type VibeId =
  | 'midnight'
  | 'daylight'
  | 'paper'
  | 'cyber'
  | 'forest'
  | 'sunset'
  | 'terminal'
  | 'ocean';

export type SurfaceStyleId = 'default' | 'glass' | 'flat' | 'brutalist';
export type BackdropStyleId = 'ambient' | 'grid' | 'dots' | 'solid';

export interface VibeDefinition {
  id: VibeId;
  name: string;
  tagline: string;
  badge: string;
  mode: 'dark' | 'light';
  swatches: [string, string, string, string];
  icon: typeof Palette;
}

export const VIBES: VibeDefinition[] = [
  {
    id: 'midnight',
    name: 'Midnight Command',
    tagline: 'Deep obsidian slate with electric indigo & cyan accents',
    badge: 'Tech Dark',
    mode: 'dark',
    swatches: ['#0b0f19', '#131a2a', '#6366f1', '#38bdf8'],
    icon: Moon,
  },
  {
    id: 'daylight',
    name: 'Daylight Studio',
    tagline: 'Crisp Nordic alabaster with elevated white cards & cobalt ink',
    badge: 'Clean Light',
    mode: 'light',
    swatches: ['#f4f6fb', '#ffffff', '#4f46e5', '#0284c7'],
    icon: Sun,
  },
  {
    id: 'paper',
    name: 'Editorial Paper',
    tagline: 'Warm newsprint cream, serif headlines & terracotta ink',
    badge: 'Magazine Light',
    mode: 'light',
    swatches: ['#f5ede0', '#fdfaf3', '#c84b31', '#1f6f5c'],
    icon: Newspaper,
  },
  {
    id: 'cyber',
    name: 'Tokyo Neon',
    tagline: 'Cyberpunk night HUD with neon magenta, cyan & synth glow',
    badge: 'Neon Dark',
    mode: 'dark',
    swatches: ['#070510', '#120d24', '#ff2a85', '#00f0ff'],
    icon: Zap,
  },
  {
    id: 'forest',
    name: 'Kyoto Matcha',
    tagline: 'Calm botanical pine, organic curves & soothing matcha greens',
    badge: 'Botanical Zen',
    mode: 'dark',
    swatches: ['#0b1510', '#13231b', '#52b788', '#f4a261'],
    icon: Leaf,
  },
  {
    id: 'sunset',
    name: 'Sunset Espresso',
    tagline: 'Warm roasted cocoa, golden-hour coral & cozy dusk tones',
    badge: 'Warm Dusk',
    mode: 'dark',
    swatches: ['#160f13', '#24181e', '#ff7b54', '#ffb26b'],
    icon: Flame,
  },
  {
    id: 'terminal',
    name: 'Terminal Matrix',
    tagline: 'High-density CRT carbon, phosphor emerald & full monospace UI',
    badge: 'Quant / CLI',
    mode: 'dark',
    swatches: ['#050806', '#0b120e', '#10b981', '#f59e0b'],
    icon: Terminal,
  },
  {
    id: 'ocean',
    name: 'Oceanic Glass',
    tagline: 'Abyssal marine navy with bioluminescent teal & sea-glass blur',
    badge: 'Marine Glass',
    mode: 'dark',
    swatches: ['#051320', '#0b2135', '#2dd4bf', '#38bdf8'],
    icon: Waves,
  },
];

export const SURFACE_STYLES: { id: SurfaceStyleId; label: string; desc: string }[] = [
  { id: 'default', label: 'Signature', desc: 'Tuned for each vibe' },
  { id: 'glass', label: 'Frosted Glass', desc: 'Translucent blur & glow' },
  { id: 'flat', label: 'Minimal Flat', desc: 'Crisp hairline borders' },
  { id: 'brutalist', label: 'Neo-Brutalist', desc: 'Sharp edges & hard offset shadow' },
];

export const BACKDROP_STYLES: { id: BackdropStyleId; label: string }[] = [
  { id: 'ambient', label: 'Ambient Glow' },
  { id: 'grid', label: 'Architectural Grid' },
  { id: 'dots', label: 'Dot Matrix' },
  { id: 'solid', label: 'Pure Solid' },
];

export interface AppearanceState {
  vibe: VibeId;
  surface: SurfaceStyleId;
  backdrop: BackdropStyleId;
}

const STORAGE_KEY = 'kontrol.appearance.v1';
const LEGACY_THEME_KEY = 'kontrol.theme';
const EVENT_NAME = 'kontrol:appearance-change';

function readInitialAppearance(): AppearanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppearanceState>;
      const vibe = VIBES.some(v => v.id === parsed.vibe) ? parsed.vibe! : 'midnight';
      const surface = SURFACE_STYLES.some(s => s.id === parsed.surface) ? parsed.surface! : 'default';
      const backdrop = BACKDROP_STYLES.some(b => b.id === parsed.backdrop) ? parsed.backdrop! : 'ambient';
      return { vibe, surface, backdrop };
    }
    const legacy = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy && VIBES.some(v => v.id === legacy)) {
      return { vibe: legacy as VibeId, surface: 'default', backdrop: 'ambient' };
    }
  } catch {
    // Ignore storage read errors
  }
  return { vibe: 'midnight', surface: 'default', backdrop: 'ambient' };
}

function applyAppearanceToDOM(state: AppearanceState) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', state.vibe);
  document.documentElement.setAttribute('data-surface', state.surface);
  document.documentElement.setAttribute('data-backdrop', state.backdrop);
}

export function useAppearance() {
  const [state, setState] = useState<AppearanceState>(() => {
    const initial = readInitialAppearance();
    applyAppearanceToDOM(initial);
    return initial;
  });

  useEffect(() => {
    applyAppearanceToDOM(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(LEGACY_THEME_KEY, state.vibe);
    } catch {
      // Ignore storage quota limits
    }
  }, [state]);

  useEffect(() => {
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<AppearanceState>).detail;
      if (detail) setState(detail);
    };
    window.addEventListener(EVENT_NAME, onCustom);
    return () => window.removeEventListener(EVENT_NAME, onCustom);
  }, []);

  function update(patch: Partial<AppearanceState>) {
    const next = { ...state, ...patch };
    setState(next);
    applyAppearanceToDOM(next);
    window.dispatchEvent(new CustomEvent<AppearanceState>(EVENT_NAME, { detail: next }));
  }

  function cycleVibe() {
    const idx = VIBES.findIndex(v => v.id === state.vibe);
    const nextVibe = VIBES[(idx + 1) % VIBES.length];
    update({ vibe: nextVibe.id });
  }

  const currentVibe = VIBES.find(v => v.id === state.vibe) ?? VIBES[0];

  return {
    ...state,
    currentVibe,
    setVibe: (vibe: VibeId) => update({ vibe }),
    setSurface: (surface: SurfaceStyleId) => update({ surface }),
    setBackdrop: (backdrop: BackdropStyleId) => update({ backdrop }),
    cycleVibe,
  };
}

export function VibeStudioPanel({ onClose }: { onClose?: () => void }) {
  const { vibe, surface, backdrop, currentVibe, setVibe, setSurface, setBackdrop, cycleVibe } = useAppearance();

  return (
    <section className="panel vibe-studio-panel" aria-label="Style and vibe explorer">
      <div className="section-title">
        <div>
          <span className="eyebrow"><Sparkles size={12} /> VISUAL VIBE &amp; STYLE STUDIO</span>
          <h2>Explore Dashboard Vibes &amp; Color Worlds</h2>
        </div>
        <div className="actions">
          <button type="button" className="button secondary compact-btn" onClick={cycleVibe}>
            <Shuffle size={14} />
            <span>Next vibe</span>
          </button>
          {onClose && (
            <button type="button" className="text-link" onClick={onClose}>
              Done
            </button>
          )}
        </div>
      </div>

      <p className="muted" style={{ marginTop: 0, marginBottom: 16 }}>
        Active vibe: <strong>{currentVibe.name}</strong> — {currentVibe.tagline}. Switch palettes, typography, card geometry, and canvas textures live.
      </p>

      <div className="vibe-preset-grid" role="radiogroup" aria-label="Color and vibe presets">
        {VIBES.map(item => {
          const selected = item.id === vibe;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`vibe-preset-card ${selected ? 'selected' : ''}`}
              onClick={() => setVibe(item.id)}
            >
              <div className="vibe-card-top">
                <div className="vibe-swatches" aria-hidden="true">
                  {item.swatches.map((color, idx) => (
                    <span key={idx} className="vibe-swatch" style={{ background: color }} />
                  ))}
                </div>
                <span className="vibe-mode-tag">{item.badge}</span>
              </div>
              <div className="vibe-card-title">
                <Icon size={15} />
                <strong>{item.name}</strong>
                {selected && <Check size={14} className="vibe-check" />}
              </div>
              <span className="vibe-card-desc">{item.tagline}</span>
            </button>
          );
        })}
      </div>

      <div className="vibe-modifiers-row">
        <div className="vibe-modifier-group">
          <span className="eyebrow"><Layers size={11} /> CARD SURFACE &amp; GEOMETRY</span>
          <div className="vibe-pill-group">
            {SURFACE_STYLES.map(s => (
              <button
                key={s.id}
                type="button"
                className={`vibe-option-pill ${surface === s.id ? 'active' : ''}`}
                onClick={() => setSurface(s.id)}
                title={s.desc}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="vibe-modifier-group">
          <span className="eyebrow"><Grid size={11} /> CANVAS BACKDROP</span>
          <div className="vibe-pill-group">
            {BACKDROP_STYLES.map(b => (
              <button
                key={b.id}
                type="button"
                className={`vibe-option-pill ${backdrop === b.id ? 'active' : ''}`}
                onClick={() => setBackdrop(b.id)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function VibeQuickRibbon({ onOpenStudio }: { onOpenStudio: () => void }) {
  const { vibe, setVibe, cycleVibe } = useAppearance();

  return (
    <section className="vibe-ribbon" aria-label="Quick vibe switcher">
      <div className="vibe-ribbon-label">
        <Palette size={15} />
        <span>Vibe:</span>
      </div>
      <div className="vibe-ribbon-list">
        {VIBES.map(item => {
          const active = item.id === vibe;
          return (
            <button
              key={item.id}
              type="button"
              className={`vibe-ribbon-chip ${active ? 'active' : ''}`}
              onClick={() => setVibe(item.id)}
              aria-pressed={active}
              title={item.tagline}
            >
              <span className="vibe-chip-dots" aria-hidden="true">
                <i style={{ background: item.swatches[0] }} />
                <i style={{ background: item.swatches[2] }} />
                <i style={{ background: item.swatches[3] }} />
              </span>
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
      <div className="vibe-ribbon-actions">
        <button type="button" className="vibe-ribbon-btn" onClick={cycleVibe} title="Cycle to next vibe">
          <Shuffle size={13} />
          <span>Cycle</span>
        </button>
        <button type="button" className="vibe-ribbon-btn" onClick={onOpenStudio}>
          <Sparkles size={13} />
          <span>Style Studio</span>
        </button>
      </div>
    </section>
  );
}
