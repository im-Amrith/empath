# 🧠 LearnAI — Adaptive Learning Dashboard

An AI-powered adaptive learning platform built with **Next.js 16**, **Framer Motion**, and **Google Gemini AI**. LearnAI monitors student engagement in real-time and dynamically adjusts content difficulty, pacing, and presentation to create a truly personalised learning experience.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Gemini AI](https://img.shields.io/badge/Gemini-2.5--flash-orange?logo=google)

---

## ✨ Features

### 🎬 Immersive Landing Experience
- 3D scroll-driven scene built with **React Three Fiber** & **Three.js**
- Neural cloud particle system, floating cards, and portal transition
- Auto-navigates to the dashboard at full scroll

### 📊 Adaptive Dashboard
- Real-time **Engagement Meter** with animated ring gauge
- **Adaptive Suggestions** that respond to engagement levels
- **Learning Snapshot** with session history
- **Feedback Widget** for student input

### 📝 Smart Content Ingestion (`/create`)
- Paste notes, upload PDFs, or enter URLs
- **Gemini AI** extracts key concepts and builds structured study modules
- Cinematic processing animation with fast-forward logic
- Glassmorphism bento cards displaying extracted concepts with importance badges

### ⚡ Adaptive Quiz (`/adaptive-quiz`)
- Infinite AI-generated quiz with **dynamic difficulty scaling**
- Adaptive algorithm: 2 correct → difficulty up, 1 wrong → difficulty down
- Real-time HUD showing topic, difficulty badge, score, and streak counter
- Smooth slide transitions between questions via `AnimatePresence`

### 👥 Sync-Study Room (`/collaborate`)
- Multi-participant video grid with dark radial gradient cards
- Pulsing audio indicators and glassmorphism name bars
- AI-generated quiz overlay with 30-second countdown timer

### 🗺️ 3D Knowledge Map (`/knowledge-map`)
- Force-directed 3D graph using **react-force-graph-3d**
- Interactive node detail panel with concept descriptions
- Visual encoding of mastery levels and topic relationships

### 🎯 Focus & Accessibility
- **Focus Hub Drawer** with bionic reading, font scaling, and tunnel vision mode
- **Webcam Emotion Tracker** using MediaPipe face detection
- **Remedial Intervention** modal triggered by low engagement

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| UI/Animation | Framer Motion, React Three Fiber |
| AI Backend | Google Gemini 2.5 Flash (`@google/generative-ai`) |
| State | Zustand |
| 3D Graphics | Three.js, `react-force-graph-3d` |
| Icons | Lucide React |
| Styling | Inline styles with glassmorphism design system |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+
- A **Google Gemini API key** ([Get one here](https://aistudio.google.com/apikey))

### Installation

```bash
git clone https://github.com/im-Amrith/empath.git
cd empath
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll land on the 3D landing page.

### Production Build

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── landing/          # 3D scroll landing experience
│   ├── dashboard/        # Main adaptive dashboard
│   ├── create/           # Smart content ingestion
│   ├── adaptive-quiz/    # AI-powered adaptive quiz
│   ├── collaborate/      # Sync-study room
│   ├── knowledge-map/    # 3D force-directed knowledge graph
│   ├── study-session/    # Study session view
│   ├── analytics/        # Analytics page
│   ├── settings/         # Settings page
│   └── api/
│       ├── generate-quiz/    # Gemini quiz generation endpoint
│       └── generate-module/  # Gemini study module endpoint
├── components/
│   ├── landing/          # 3D scene, overlays, neural cloud
│   ├── dashboard/        # Engagement meter, suggestions, snapshot
│   ├── create/           # Upload zone, processing sequence, module card
│   ├── collaborate/      # Video cards, quiz overlay
│   ├── knowledge-map/    # Graph component, node detail panel
│   ├── layout/           # Sidebar, navbar, animated background
│   ├── study/            # Emotion tracker, remedial intervention
│   └── ui/               # GlassCard, GlassButton, RingMeter
├── store/                # Zustand engagement store
├── lib/                  # Constants, utilities, graph data
└── hooks/                # Custom hooks
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Classic Black | `#0A0A0A` | Primary background |
| Golden Pitch | `#4A4839` | Secondary / muted elements |
| Power Orange | `#FF4D00` | Accent, CTAs, highlights |
| Off White | `#F4F0E6` | Text on dark surfaces |
| Glass | `rgba(244,240,230,0.35)` | Glassmorphism fills |
| Glass Border | `rgba(255,255,255,0.18)` | Glassmorphism borders |

Heavy use of `backdrop-filter: blur()`, radial gradients, and spring-based Framer Motion animations throughout.

---

## 📄 License

MIT

---

Built with ❤️ for inclusive, adaptive education.
