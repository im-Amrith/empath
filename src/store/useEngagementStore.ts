import { create } from "zustand";

// ─── Types ───────────────────────────────────────────────
export interface Suggestion {
  id: string;
  text: string;
  icon: "book" | "clock" | "target" | "brain" | "zap";
}

export interface EngagementState {
  // Core metrics (0–100)
  focusLevel: number;
  joyLevel: number;
  frustrationLevel: number;

  // AI-generated suggestions
  currentSuggestions: Suggestion[];

  // User mood feedback
  mood: "happy" | "neutral" | "sad" | null;
  moodConfirmed: boolean;

  // Settings
  interventionFrequency: "low" | "medium" | "high";
  autoAdapt: boolean;

  // Session tracking
  sessionActive: boolean;
  sessionElapsed: number; // seconds

  // Sidebar
  sidebarCollapsed: boolean;

  // Focus Hub / Accessibility
  focusHubOpen: boolean;
  tunnelVision: boolean;
  bionicReading: boolean;
  ttsSpeed: number; // 0.5 – 2.0

  // ─── Actions ─────────────────────────────────────────
  setFocus: (v: number) => void;
  setJoy: (v: number) => void;
  setFrustration: (v: number) => void;
  setSuggestions: (s: Suggestion[]) => void;
  setMood: (m: "happy" | "neutral" | "sad" | null) => void;
  confirmMood: () => void;
  resetMood: () => void;
  setInterventionFrequency: (f: "low" | "medium" | "high") => void;
  setAutoAdapt: (v: boolean) => void;
  startSession: () => void;
  endSession: () => void;
  tick: () => void;

  // Sidebar actions
  toggleSidebar: () => void;

  // Focus Hub actions
  toggleFocusHub: () => void;
  setTunnelVision: (v: boolean) => void;
  setBionicReading: (v: boolean) => void;
  setTtsSpeed: (v: number) => void;

  // Mock simulation
  simulateFocusDrop: () => void;
  simulateEngagementBoost: () => void;
}

// ─── Default suggestions ─────────────────────────────────
const defaultSuggestions: Suggestion[] = [
  { id: "1", text: "Switch to a visual explanation for this concept", icon: "book" },
  { id: "2", text: "Take a 3-minute stretch break", icon: "clock" },
  { id: "3", text: "Try a shorter, gamified quiz to regain momentum", icon: "target" },
];

// ─── Store ───────────────────────────────────────────────
export const useEngagementStore = create<EngagementState>((set, get) => ({
  focusLevel: 78,
  joyLevel: 65,
  frustrationLevel: 32,
  currentSuggestions: defaultSuggestions,

  mood: null,
  moodConfirmed: false,

  interventionFrequency: "medium",
  autoAdapt: true,

  sessionActive: false,
  sessionElapsed: 0,

  // Sidebar
  sidebarCollapsed: false,

  // Focus Hub / Accessibility
  focusHubOpen: false,
  tunnelVision: false,
  bionicReading: false,
  ttsSpeed: 1.0,

  // ─── Setters ─────────────────────────────────────────
  setFocus: (v) => set({ focusLevel: clamp(v) }),
  setJoy: (v) => set({ joyLevel: clamp(v) }),
  setFrustration: (v) => set({ frustrationLevel: clamp(v) }),
  setSuggestions: (s) => set({ currentSuggestions: s }),

  setMood: (m) => set({ mood: m, moodConfirmed: false }),
  confirmMood: () => set({ moodConfirmed: true }),
  resetMood: () => set({ mood: null, moodConfirmed: false }),

  setInterventionFrequency: (f) => set({ interventionFrequency: f }),
  setAutoAdapt: (v) => set({ autoAdapt: v }),

  startSession: () => set({ sessionActive: true, sessionElapsed: 0 }),
  endSession: () => set({ sessionActive: false }),
  tick: () => {
    const s = get();
    if (!s.sessionActive) return;
    set({ sessionElapsed: s.sessionElapsed + 1 });
  },

  // Sidebar actions
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  // Focus Hub actions
  toggleFocusHub: () => set((s) => ({ focusHubOpen: !s.focusHubOpen })),
  setTunnelVision: (v) => set({ tunnelVision: v }),
  setBionicReading: (v) => set({ bionicReading: v }),
  setTtsSpeed: (v) => set({ ttsSpeed: v }),

  // ─── Mock simulations ────────────────────────────────
  simulateFocusDrop: () => {
    const s = get();
    const newFocus = clamp(s.focusLevel - 22);
    const newFrustration = clamp(s.frustrationLevel + 18);
    set({
      focusLevel: newFocus,
      frustrationLevel: newFrustration,
      currentSuggestions: [
        { id: "d1", text: "Your focus dropped — try a 2-minute breathing exercise", icon: "brain" },
        { id: "d2", text: "Switch to an interactive diagram for this topic", icon: "book" },
        { id: "d3", text: "Let's do a quick recap quiz to re-engage", icon: "zap" },
      ],
    });
  },

  simulateEngagementBoost: () => {
    const s = get();
    set({
      focusLevel: clamp(s.focusLevel + 15),
      joyLevel: clamp(s.joyLevel + 10),
      frustrationLevel: clamp(s.frustrationLevel - 12),
      currentSuggestions: [
        { id: "b1", text: "Great momentum! Ready for an advanced challenge?", icon: "zap" },
        { id: "b2", text: "You're in the zone — let's extend this session", icon: "clock" },
        { id: "b3", text: "Unlock the next module while your energy is high", icon: "target" },
      ],
    });
  },
}));

// ─── Helpers ─────────────────────────────────────────────
function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}
