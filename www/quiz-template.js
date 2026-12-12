/**
 * QuizStudio v1.2 — Cozy Astronomy Exam Player & Single-File HTML Exporter
 * Aesthetic: Midnight Cozy (#0D1117 -> #141923, Starlight Gold #E6B87D, Sage #7FB086, Coral #D97777)
 *          & Warm Daylight (#FAF7F2 cream paper, #FFFFFF soft cards, #2A2826 soft ink)
 * Modes: Training (instant ripple + smooth grid-template-rows AI reasoning, untimed)
 *      & Practice (timed exam, optional Shuffle Questions & Shuffle Options A/B/C/D)
 * Layout: Supports both smooth Horizontal Slide ("Từng câu") & Full List ("Danh sách")
 */
(function (global) {
  'use strict';

  function getExamCSS() {
    return `
/* QuizStudio v1.2 — Cozy Astronomy Exam Player */
.qs-exam-root {
  --ease-celestial: cubic-bezier(0.22, 1, 0.36, 1);

  /* Midnight Cozy (Dark Default) */
  --ex-bg-top: #0D1117;
  --ex-bg-bot: #141923;
  --ex-bg-elevated: rgba(22, 27, 38, 0.74);
  --ex-bg-solid: #151B26;
  --ex-bg-subtle: rgba(255, 248, 231, 0.038);
  --ex-bg-hover: rgba(255, 248, 231, 0.075);
  --ex-border: rgba(255, 248, 231, 0.085);
  --ex-border-strong: rgba(255, 248, 231, 0.18);
  --ex-border-gold: rgba(230, 184, 125, 0.36);
  --ex-text: #F2EFE9;
  --ex-text-secondary: #98A0B0;
  --ex-text-muted: #6C7485;
  --ex-header-bg: rgba(15, 20, 29, 0.82);
  --ex-shadow: 0 18px 42px -18px rgba(0, 0, 0, 0.65);

  --ex-gold: #E6B87D;
  --ex-gold-ink: #16130E;
  --ex-gold-soft: rgba(230, 184, 125, 0.15);
  --ex-gold-border: rgba(230, 184, 125, 0.44);

  --ex-blue: #7BA3C7;
  --ex-blue-soft: rgba(123, 163, 199, 0.16);
  --ex-blue-border: rgba(123, 163, 199, 0.44);

  --ex-correct-bg: rgba(127, 176, 134, 0.15);
  --ex-correct-border: rgba(127, 176, 134, 0.52);
  --ex-correct-text: #9FD0A6;
  --ex-correct-solid: #7FB086;

  --ex-wrong-bg: rgba(217, 119, 119, 0.15);
  --ex-wrong-border: rgba(217, 119, 119, 0.52);
  --ex-wrong-text: #EA9E9E;
  --ex-wrong-solid: #D97777;

  --ex-flag-bg: rgba(230, 184, 125, 0.16);
  --ex-flag-border: rgba(230, 184, 125, 0.5);
  --ex-flag-text: #E6B87D;

  --ex-ai-bg: linear-gradient(135deg, rgba(230, 184, 125, 0.08) 0%, rgba(123, 163, 199, 0.07) 100%);
  --ex-ai-border: rgba(230, 184, 125, 0.26);

  position: relative;
  background: linear-gradient(165deg, var(--ex-bg-top) 0%, #101520 50%, var(--ex-bg-bot) 100%);
  color: var(--ex-text);
  font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
  min-height: 100vh;
  transition: background 0.3s var(--ease-celestial), color 0.25s ease;
}

.qs-exam-root.qs-has-bg {
  background: transparent;
}

/* Warm Daylight Mode (Cozy Cream Paper) */
.qs-exam-root.qs-light {
  --ex-bg-top: #FAF7F2;
  --ex-bg-bot: #F3EDE3;
  --ex-bg-elevated: rgba(255, 255, 255, 0.9);
  --ex-bg-solid: #FFFFFF;
  --ex-bg-subtle: rgba(42, 40, 38, 0.035);
  --ex-bg-hover: rgba(42, 40, 38, 0.068);
  --ex-border: rgba(42, 40, 38, 0.09);
  --ex-border-strong: rgba(42, 40, 38, 0.2);
  --ex-border-gold: rgba(184, 134, 68, 0.42);
  --ex-text: #2A2826;
  --ex-text-secondary: #5E5953;
  --ex-text-muted: #847D75;
  --ex-header-bg: rgba(250, 247, 242, 0.88);
  --ex-shadow: 0 14px 34px -16px rgba(42, 40, 38, 0.14);

  --ex-gold: #B88644;
  --ex-gold-ink: #FFFFFF;
  --ex-gold-soft: rgba(184, 134, 68, 0.13);
  --ex-gold-border: rgba(184, 134, 68, 0.45);

  --ex-blue: #4E7699;
  --ex-blue-soft: rgba(78, 118, 153, 0.12);
  --ex-blue-border: rgba(78, 118, 153, 0.42);

  --ex-correct-bg: rgba(62, 124, 75, 0.11);
  --ex-correct-border: rgba(62, 124, 75, 0.48);
  --ex-correct-text: #2E6A3B;
  --ex-correct-solid: #3E7C4B;

  --ex-wrong-bg: rgba(192, 85, 85, 0.1);
  --ex-wrong-border: rgba(192, 85, 85, 0.48);
  --ex-wrong-text: #A83E3E;
  --ex-wrong-solid: #C05555;

  --ex-flag-bg: rgba(184, 134, 68, 0.14);
  --ex-flag-border: rgba(184, 134, 68, 0.48);
  --ex-flag-text: #9A6B2F;

  --ex-ai-bg: linear-gradient(135deg, rgba(184, 134, 68, 0.08) 0%, rgba(78, 118, 153, 0.06) 100%);
  --ex-ai-border: rgba(184, 134, 68, 0.28);

  background: linear-gradient(165deg, var(--ex-bg-top) 0%, var(--ex-bg-bot) 100%);
}

/* Subtle Celestial Sky Layer for Exam Player */
.ex-sky-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  transition: opacity 0.3s ease;
}

.qs-light .ex-sky-layer {
  opacity: 0.22;
}

.ex-sky-nebula-a {
  position: absolute;
  width: 560px;
  height: 460px;
  top: -190px;
  left: -100px;
  border-radius: 9999px;
  filter: blur(110px);
  background: radial-gradient(circle, rgba(230, 184, 125, 0.12) 0%, transparent 70%);
}

.ex-sky-nebula-b {
  position: absolute;
  width: 580px;
  height: 480px;
  bottom: -200px;
  right: -120px;
  border-radius: 9999px;
  filter: blur(110px);
  background: radial-gradient(circle, rgba(123, 163, 199, 0.13) 0%, transparent 70%);
}

.ex-sky-stars {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(1px 1px at 14% 22%, rgba(255, 248, 231, 0.48) 50%, transparent 100%),
    radial-gradient(1.2px 1.2px at 46% 32%, rgba(230, 184, 125, 0.45) 50%, transparent 100%),
    radial-gradient(1px 1px at 78% 18%, rgba(255, 248, 231, 0.45) 50%, transparent 100%),
    radial-gradient(1.2px 1.2px at 84% 70%, rgba(123, 163, 199, 0.45) 50%, transparent 100%),
    radial-gradient(1px 1px at 26% 78%, rgba(255, 248, 231, 0.4) 50%, transparent 100%);
  background-size: 520px 520px;
}

.ex-bg-layer {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.ex-bg-img {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
  object-fit: cover;
  transform: scale(1.04);
}

.ex-bg-overlay {
  position: absolute;
  inset: 0;
  transition: background-color 0.25s ease;
}

.ex-content-wrap {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  padding-bottom: calc(72px + env(safe-area-inset-bottom, 0px));
}

.ex-header {
  background: var(--ex-header-bg);
  border-bottom: 1px solid var(--ex-border);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding-top: env(safe-area-inset-top, 0px);
}

.ex-card {
  background: var(--ex-bg-elevated);
  border: 1px solid var(--ex-border);
  box-shadow: var(--ex-shadow);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-radius: 22px;
}

.qs-exam-root button {
  transition: all 0.22s var(--ease-celestial);
}

.qs-exam-root button:active:not(:disabled) {
  transform: scale(0.97);
}

.ex-btn {
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  color: var(--ex-text);
}

.ex-btn:hover {
  background: var(--ex-bg-hover);
  border-color: var(--ex-border-strong);
  transform: translateY(-1px);
}

.ex-btn-gold {
  background: linear-gradient(135deg, #EBC48F 0%, #DCA867 100%);
  color: #16130E;
  border: 1px solid rgba(255, 245, 224, 0.45);
  box-shadow: 0 10px 24px -10px rgba(230, 184, 125, 0.55);
  font-weight: 600;
}

.ex-btn-gold:hover {
  filter: brightness(1.05);
  transform: translateY(-1.5px);
}

.ex-btn-sage {
  background: linear-gradient(135deg, #7FB086 0%, #65966D 100%);
  color: #0E1B11;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 10px 24px -10px rgba(127, 176, 134, 0.5);
  font-weight: 600;
}

.ex-btn-sage:hover {
  filter: brightness(1.05);
  transform: translateY(-1.5px);
}

.ex-muted { color: var(--ex-text-muted); }
.ex-secondary { color: var(--ex-text-secondary); }

/* Milky-Way Progress Bar */
.ex-milky-bar {
  background: linear-gradient(90deg, #7BA3C7 0%, #E6B87D 52%, #7FB086 100%);
  background-size: 200% 100%;
  animation: exMilkyFlow 6s linear infinite;
  transition: width 0.45s var(--ease-celestial);
}

/* Segmented Mode Switcher */
.ex-mode-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 9999px;
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
}

.ex-mode-tab {
  padding: 5px 11px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ex-text-secondary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.ex-mode-tab:hover {
  color: var(--ex-text);
}

.ex-mode-tab.active-training {
  background: var(--ex-correct-bg);
  color: var(--ex-correct-text);
  border: 1px solid var(--ex-correct-border);
}

.ex-mode-tab.active-practice {
  background: var(--ex-gold-soft);
  color: var(--ex-gold);
  border: 1px solid var(--ex-gold-border);
}

/* Lobby Mode Cards */
.ex-lobby-card {
  background: var(--ex-bg-subtle);
  border: 1.5px solid var(--ex-border);
  border-radius: 20px;
  padding: 20px;
  text-align: left;
  cursor: pointer;
}

.ex-lobby-card:hover {
  border-color: var(--ex-border-strong);
  background: var(--ex-bg-hover);
  transform: translateY(-2px);
}

.ex-lobby-card.selected-training {
  background: var(--ex-correct-bg);
  border-color: var(--ex-correct-border);
}

.ex-lobby-card.selected-practice {
  background: var(--ex-gold-soft);
  border-color: var(--ex-gold-border);
}

/* Cozy Toggle Switch */
.ex-switch {
  position: relative;
  width: 40px;
  height: 22px;
  border-radius: 9999px;
  background: var(--ex-border-strong);
  transition: background-color 0.22s var(--ease-celestial);
  flex-shrink: 0;
}

.ex-switch::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  background: #FFFFFF;
  transition: transform 0.24s var(--ease-celestial);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.ex-switch.on {
  background: var(--ex-gold);
}

.ex-switch.on::after {
  transform: translateX(18px);
}

.ex-timer {
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}
.ex-timer.warn {
  background: var(--ex-flag-bg);
  border-color: var(--ex-flag-border);
  color: var(--ex-flag-text);
}
.ex-timer.danger {
  background: var(--ex-wrong-bg);
  border-color: var(--ex-wrong-border);
  color: var(--ex-wrong-text);
  animation: exPulse 1.2s infinite;
}

/* Palette Button */
.ex-pal-btn {
  position: relative;
  height: 36px;
  border-radius: 11px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  color: var(--ex-text-secondary);
  cursor: pointer;
}

.ex-pal-btn:hover {
  border-color: var(--ex-border-gold);
  color: var(--ex-text);
  transform: translateY(-1px);
}

.ex-pal-btn.selected {
  background: var(--ex-blue-soft);
  border-color: var(--ex-blue-border);
  color: var(--ex-blue);
}

.ex-pal-btn.current-focus {
  box-shadow: 0 0 0 2px var(--ex-gold);
  color: var(--ex-text);
}

.ex-pal-btn.flagged {
  border-color: var(--ex-flag-border);
}

.ex-pal-btn.correct {
  background: var(--ex-correct-bg);
  border-color: var(--ex-correct-border);
  color: var(--ex-correct-text);
}

.ex-pal-btn.wrong {
  background: var(--ex-wrong-bg);
  border-color: var(--ex-wrong-border);
  color: var(--ex-wrong-text);
}

.ex-pal-flag-dot {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: var(--ex-gold);
}

/* Option Button with Gentle Ripple Pulse */
.ex-option {
  position: relative;
  overflow: hidden;
  width: 100%;
  text-align: left;
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  border-radius: 16px;
  padding: 13px 16px;
  display: flex;
  align-items: flex-start;
  gap: 13px;
  cursor: pointer;
  color: var(--ex-text);
}

.ex-option:hover:not(:disabled) {
  background: var(--ex-bg-hover);
  border-color: var(--ex-border-strong);
  transform: translateY(-1px);
}

.ex-option:disabled {
  cursor: default;
}

.ex-option.is-picked {
  background: var(--ex-blue-soft);
  border-color: var(--ex-blue-border);
}

.ex-option.is-correct {
  background: var(--ex-correct-bg);
  border-color: var(--ex-correct-border);
}

.ex-option.is-wrong {
  background: var(--ex-wrong-bg);
  border-color: var(--ex-wrong-border);
}

.ex-option.just-revealed::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  animation: exOptionRipple 0.55s var(--ease-celestial) forwards;
}

.ex-option.is-correct.just-revealed::after {
  box-shadow: 0 0 0 0 rgba(127, 176, 134, 0.5);
  background: radial-gradient(circle at 20% 50%, rgba(127, 176, 134, 0.28), transparent 72%);
}

.ex-option.is-wrong.just-revealed::after {
  box-shadow: 0 0 0 0 rgba(217, 119, 119, 0.45);
  background: radial-gradient(circle at 20% 50%, rgba(217, 119, 119, 0.25), transparent 72%);
}

.ex-opt-badge {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--ex-bg-hover);
  border: 1px solid var(--ex-border);
  color: var(--ex-text-secondary);
  transition: all 0.22s var(--ease-celestial);
}

.ex-option.is-picked .ex-opt-badge {
  background: var(--ex-blue);
  border-color: var(--ex-blue);
  color: #FFFFFF;
}

.ex-option.is-correct .ex-opt-badge {
  background: var(--ex-correct-solid);
  border-color: var(--ex-correct-solid);
  color: #FFFFFF;
}

.ex-option.is-wrong .ex-opt-badge {
  background: var(--ex-wrong-solid);
  border-color: var(--ex-wrong-solid);
  color: #FFFFFF;
}

/* Flag Toggle */
.ex-flag-btn {
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  color: var(--ex-text-muted);
}

.ex-flag-btn:hover {
  color: var(--ex-text);
  border-color: var(--ex-border-strong);
}

.ex-flag-btn.flagged {
  background: var(--ex-flag-bg);
  border-color: var(--ex-flag-border);
  color: var(--ex-flag-text);
}

/* Smooth grid-template-rows AI Reasoning Box */
.ex-ai-accordion {
  background: var(--ex-ai-bg);
  border: 1px solid var(--ex-ai-border);
  border-radius: 16px;
  overflow: hidden;
}

.ex-ai-trigger {
  width: 100%;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  text-align: left;
  color: var(--ex-gold);
}

.ex-ai-body {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.36s var(--ease-celestial);
}

.ex-ai-accordion.is-open .ex-ai-body {
  grid-template-rows: 1fr;
}

.ex-ai-inner {
  overflow: hidden;
}

.ex-ai-chevron {
  transition: transform 0.3s var(--ease-celestial);
}

.ex-ai-accordion.is-open .ex-ai-chevron {
  transform: rotate(180deg);
}

/* Filter Pills */
.ex-filter-pill {
  background: var(--ex-bg-subtle);
  border: 1px solid var(--ex-border);
  color: var(--ex-text-secondary);
}
.ex-filter-pill:hover {
  border-color: var(--ex-border-strong);
  color: var(--ex-text);
}
.ex-filter-pill.active {
  background: var(--ex-gold-soft);
  border-color: var(--ex-gold-border);
  color: var(--ex-gold);
  font-weight: 600;
}
.ex-filter-pill.active-wrong {
  background: var(--ex-wrong-bg);
  border-color: var(--ex-wrong-border);
  color: var(--ex-wrong-text);
  font-weight: 600;
}

/* Question Card Entrance & Horizontal Slide Transitions */
.ex-q-card {
  scroll-margin-top: 96px;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.ex-q-card.anim-stagger {
  animation: exFadeUp 0.4s var(--ease-celestial) both;
  animation-delay: calc(min(var(--ex-idx, 0), 8) * 32ms);
}

.ex-q-card.anim-slide-next {
  animation: exSlideNext 0.34s var(--ease-celestial) both;
}

.ex-q-card.anim-slide-prev {
  animation: exSlidePrev 0.34s var(--ease-celestial) both;
}

.ex-modal-bg {
  background: rgba(9, 12, 18, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.ex-modal-box {
  background: var(--ex-bg-solid);
  border: 1px solid var(--ex-border-strong);
  border-radius: 24px;
  box-shadow: 0 28px 66px -14px rgba(0, 0, 0, 0.7);
}

.katex { font-size: 1.05em; }
.katex-display { margin: 0.55em 0 !important; overflow-x: auto; overflow-y: hidden; }

@keyframes exPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

@keyframes exMilkyFlow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@keyframes exOptionRipple {
  0% { opacity: 0.9; transform: scale(0.96); }
  100% { opacity: 0; transform: scale(1.03); }
}

@keyframes exFadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes exSlideNext {
  from { opacity: 0; transform: translateX(26px); }
  to { opacity: 1; transform: translateX(0); }
}

@keyframes exSlidePrev {
  from { opacity: 0; transform: translateX(-26px); }
  to { opacity: 1; transform: translateX(0); }
}

@media (max-width: 768px) {
  html,
  body,
  .qs-exam-root {
    overflow-x: hidden;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }

  .ex-header > div {
    padding-left: 8px !important;
    padding-right: 8px !important;
    height: auto !important;
    min-height: 52px;
    padding-top: 8px;
    padding-bottom: 8px;
    gap: 6px !important;
  }

  .ex-content-wrap > div,
  .ex-content-wrap > main {
    width: 100% !important;
    max-width: 100% !important;
    padding-left: 8px !important;
    padding-right: 8px !important;
    padding-top: 12px !important;
    gap: 12px !important;
    box-sizing: border-box;
  }

  .ex-card {
    width: 100% !important;
    max-width: 100% !important;
    border-radius: 16px;
    padding: 12px !important;
    box-sizing: border-box;
  }

  .ex-card .grid:not(#ex-palette-grid) {
    grid-template-columns: 1fr !important;
    gap: 10px !important;
  }

  .ex-q-card > .ex-math-content {
    font-size: 16px !important;
    line-height: 1.48 !important;
  }

  .ex-option {
    min-height: 48px;
    padding: 12px !important;
    align-items: center;
  }

  .ex-option .ex-math-content {
    font-size: 15px !important;
    line-height: 1.45 !important;
  }

  .ex-btn-gold,
  .ex-btn-sage,
  .ex-lobby-card,
  .ex-ai-trigger,
  .ex-filter-pill {
    min-height: 44px;
    font-size: 15px;
    line-height: 1.4;
  }

  .ex-pal-btn {
    height: 40px;
    font-size: 13px;
  }

  .ex-modal-box {
    width: calc(100vw - 16px);
    max-width: calc(100vw - 16px);
    padding: 12px !important;
    border-radius: 18px;
    box-sizing: border-box;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qs-exam-root *,
  .qs-exam-root *::before,
  .qs-exam-root *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
  }

  /**
   * Pure Fisher-Yates preparation helper for questions & options shuffling.
   */
  function prepareExamQuestions(sourceQuestions, shuffleQuestions, shuffleOptions, rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var letters = ['A', 'B', 'C', 'D'];

    var cloned = (sourceQuestions || []).map(function (q, idx) {
      var opts = q.options || {};
      return {
        id: q.id != null ? q.id : idx + 1,
        originalIndex: idx + 1,
        text: q.text || '',
        options: {
          A: opts.A != null ? String(opts.A) : '',
          B: opts.B != null ? String(opts.B) : '',
          C: opts.C != null ? String(opts.C) : '',
          D: opts.D != null ? String(opts.D) : '',
        },
        answer: q.answer ? String(q.answer).trim().toUpperCase() : '',
        reasoning: q.reasoning || '',
      };
    });

    function fisherYates(arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }

    if (shuffleQuestions) {
      fisherYates(cloned);
    }

    if (shuffleOptions) {
      for (var k = 0; k < cloned.length; k++) {
        var item = cloned[k];
        var entries = letters.map(function (letter) {
          return { oldKey: letter, text: item.options[letter] };
        });
        fisherYates(entries);

        var nextOpts = {};
        var nextAns = '';
        for (var m = 0; m < 4; m++) {
          var newKey = letters[m];
          nextOpts[newKey] = entries[m].text;
          if (item.answer && entries[m].oldKey === item.answer) {
            nextAns = newKey;
          }
        }
        item.options = nextOpts;
        item.answer = nextAns;
      }
    }

    for (var n = 0; n < cloned.length; n++) {
      cloned[n].runId = n + 1;
    }

    return cloned;
  }

  /**
   * Self-contained Cozy Astronomy Exam Player runtime.
   * Serialized via `bootExamPlayer.toString()` for standalone HTML exports.
   */
  function bootExamPlayer(rootEl, quizData, options) {
    options = options || {};
    var sourceQuestions = (quizData && Array.isArray(quizData.questions)) ? quizData.questions : [];
    var examTitle = (quizData && quizData.title) ? String(quizData.title) : 'Đề thi trắc nghiệm';
    var durationMinutes = Math.max(1, parseInt(quizData && quizData.durationMinutes, 10) || 45);
    var totalSeconds = durationMinutes * 60;
    var branding = (quizData && quizData.branding) || options.branding || null;
    var appName = (branding && branding.appName) ? String(branding.appName) : 'QuizStudio';
    var logoDataUrl = (branding && branding.logoDataUrl) ? String(branding.logoDataUrl) : '';
    var bgImageUrl = (branding && branding.bgImageUrl) ? String(branding.bgImageUrl) : '';
    var bgBlur = branding && typeof branding.bgBlur === 'number' ? branding.bgBlur : 6;
    var bgOpacity = branding && typeof branding.bgOpacity === 'number' ? branding.bgOpacity : 0.72;

    var state = {
      screen: options.skipLobby ? 'playing' : 'lobby', // 'lobby' | 'playing'
      mode: options.initialMode === 'training' ? 'training' : 'practice',
      viewLayout: 'list', // 'list' | 'single' (smooth horizontal slide)
      currentSlidePos: 0,
      slideDir: 'next',
      shuffleQuestions: Boolean(options.shuffleQuestions),
      shuffleOptions: Boolean(options.shuffleOptions),
      questions: [],
      answers: {},
      flags: {},
      openReasonings: {}, // { [runId]: true }
      submitted: false,
      reviewFilter: 'all',
      secondsLeft: totalSeconds,
      elapsedSeconds: 0,
      timerId: null,
      theme: (function () {
        try {
          return localStorage.getItem('quizstudio_exam_theme') === 'light' ? 'light' : 'dark';
        } catch (e) {
          return 'dark';
        }
      })(),
      score10: 0,
      correctCount: 0,
      wrongCount: 0,
      unansweredCount: 0,
    };

    function cloneAndShuffleQuestions(src, doShuffleQ, doShuffleOpt) {
      var letters = ['A', 'B', 'C', 'D'];
      var cloned = src.map(function (q, idx) {
        var opts = q.options || {};
        return {
          id: q.id != null ? q.id : idx + 1,
          originalIndex: idx + 1,
          text: q.text || '',
          options: {
            A: opts.A != null ? String(opts.A) : '',
            B: opts.B != null ? String(opts.B) : '',
            C: opts.C != null ? String(opts.C) : '',
            D: opts.D != null ? String(opts.D) : '',
          },
          answer: q.answer ? String(q.answer).trim().toUpperCase() : '',
          reasoning: q.reasoning || '',
        };
      });

      function fy(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = arr[i];
          arr[i] = arr[j];
          arr[j] = t;
        }
        return arr;
      }

      if (doShuffleQ) fy(cloned);

      if (doShuffleOpt) {
        for (var k = 0; k < cloned.length; k++) {
          var item = cloned[k];
          var entries = letters.map(function (l) {
            return { oldKey: l, text: item.options[l] };
          });
          fy(entries);
          var nextOpts = {};
          var nextAns = '';
          for (var m = 0; m < 4; m++) {
            var nk = letters[m];
            nextOpts[nk] = entries[m].text;
            if (item.answer && entries[m].oldKey === item.answer) {
              nextAns = nk;
            }
          }
          item.options = nextOpts;
          item.answer = nextAns;
        }
      }

      for (var n = 0; n < cloned.length; n++) {
        cloned[n].runId = n + 1;
      }
      return cloned;
    }

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatTextWithBreaks(str) {
      return escapeHtml(str).replace(/\n/g, '<br>');
    }

    function formatTime(sec) {
      var s = Math.max(0, sec | 0);
      var h = Math.floor(s / 3600);
      var m = Math.floor((s % 3600) / 60);
      var r = s % 60;
      var pad = function (n) { return n < 10 ? '0' + n : String(n); };
      return h > 0 ? pad(h) + ':' + pad(m) + ':' + pad(r) : pad(m) + ':' + pad(r);
    }

    function renderKaTeX(el) {
      if (!el || typeof window.renderMathInElement !== 'function') return;
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false },
          ],
          throwOnError: false,
          strict: false,
        });
      } catch (e) {}
    }

    function refreshIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try {
          window.lucide.createIcons();
        } catch (e) {}
      }
    }

    function fireConfetti() {
      if (typeof window.confetti !== 'function') return;
      var colors = ['#E6B87D', '#7BA3C7', '#7FB086', '#F2EFE9', '#D97777', '#F6DFBC'];
      window.confetti({ particleCount: 85, spread: 72, origin: { y: 0.6 }, colors: colors });
      setTimeout(function () {
        window.confetti({ particleCount: 50, angle: 60, spread: 58, origin: { x: 0.08, y: 0.65 }, colors: colors });
        window.confetti({ particleCount: 50, angle: 120, spread: 58, origin: { x: 0.92, y: 0.65 }, colors: colors });
      }, 280);
    }

    function stopTimer() {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
    }

    function updateTimerUI() {
      var timerEl = rootEl.querySelector('#ex-timer-pill');
      var timerText = rootEl.querySelector('#ex-timer-text');
      if (!timerEl || !timerText) return;
      if (state.mode === 'training') {
        timerEl.classList.remove('warn', 'danger');
        timerText.textContent = 'Tự do';
        return;
      }
      timerText.textContent = formatTime(state.secondsLeft);
      timerEl.classList.remove('warn', 'danger');
      if (!state.submitted) {
        if (state.secondsLeft <= 60) timerEl.classList.add('danger');
        else if (state.secondsLeft <= 300) timerEl.classList.add('warn');
      }
    }

    function startTimer() {
      stopTimer();
      updateTimerUI();
      if (state.mode === 'training') return;
      state.timerId = setInterval(function () {
        if (state.submitted || state.mode !== 'practice') {
          stopTimer();
          return;
        }
        state.secondsLeft -= 1;
        state.elapsedSeconds += 1;
        updateTimerUI();
        if (state.secondsLeft <= 0) {
          state.secondsLeft = 0;
          updateTimerUI();
          submitExam(true);
        }
      }, 1000);
    }

    function getAnsweredCount() {
      var c = 0;
      for (var i = 0; i < state.questions.length; i++) {
        if (state.answers[state.questions[i].runId]) c++;
      }
      return c;
    }

    function getFlaggedCount() {
      var c = 0;
      for (var i = 0; i < state.questions.length; i++) {
        if (state.flags[state.questions[i].runId]) c++;
      }
      return c;
    }

    function isQuestionCorrect(q) {
      var picked = state.answers[q.runId];
      return Boolean(picked && q.answer && picked.toUpperCase() === String(q.answer).toUpperCase());
    }

    function getTrainingStats() {
      var answered = 0;
      var correct = 0;
      var wrong = 0;
      for (var i = 0; i < state.questions.length; i++) {
        var q = state.questions[i];
        var p = state.answers[q.runId];
        if (!p) continue;
        answered++;
        if (isQuestionCorrect(q)) correct++;
        else wrong++;
      }
      return { answered: answered, correct: correct, wrong: wrong };
    }

    function getFilteredQuestions() {
      var list = [];
      for (var i = 0; i < state.questions.length; i++) {
        var q = state.questions[i];
        var picked = state.answers[q.runId] || '';
        var isCorrect = isQuestionCorrect(q);
        var isFlagged = Boolean(state.flags[q.runId]);
        if (state.mode === 'training') {
          if (state.reviewFilter === 'wrong' && (!picked || isCorrect)) continue;
          if (state.reviewFilter === 'flagged' && !isFlagged) continue;
        } else if (state.submitted) {
          if (state.reviewFilter === 'wrong' && isCorrect) continue;
          if (state.reviewFilter === 'flagged' && !isFlagged) continue;
        }
        list.push({ q: q, index: i });
      }
      return list;
    }

    function getSkyAndBgHtml() {
      var skyHtml =
        '<div class="ex-sky-layer">' +
          '<div class="ex-sky-nebula-a"></div>' +
          '<div class="ex-sky-nebula-b"></div>' +
          '<div class="ex-sky-stars"></div>' +
        '</div>';
      if (!bgImageUrl) return skyHtml;
      var safeUrl = bgImageUrl.replace(/"/g, '&quot;');
      var overlayRgb = state.theme === 'light' ? '250, 247, 242' : '13, 17, 23';
      return (
        '<div class="ex-bg-layer">' +
          '<div class="ex-bg-img" style="background-image:url(\'' + safeUrl + '\');filter:blur(' + bgBlur + 'px)"></div>' +
          '<div id="ex-bg-overlay-el" class="ex-bg-overlay" style="background-color:rgba(' + overlayRgb + ',' + bgOpacity + ')"></div>' +
        '</div>'
      );
    }

    function getBrandLogoHtml() {
      if (logoDataUrl) {
        return '<img src="' + escapeHtml(logoDataUrl) + '" alt="Logo" class="w-8 h-8 rounded-full object-cover border shrink-0" style="border-color:var(--ex-border-gold)" />';
      }
      return (
        '<div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style="background:var(--ex-gold-soft);border:1px solid var(--ex-gold-border);color:var(--ex-gold)">' +
          '<i data-lucide="compass" class="w-4 h-4"></i>' +
        '</div>'
      );
    }

    function applyTheme() {
      var wrapper = rootEl.querySelector('.qs-exam-root');
      if (!wrapper) return;
      wrapper.classList.toggle('qs-light', state.theme === 'light');
      wrapper.classList.toggle('qs-dark', state.theme !== 'light');
      var overlayEl = rootEl.querySelector('#ex-bg-overlay-el');
      if (overlayEl) {
        var rgb = state.theme === 'light' ? '250, 247, 242' : '13, 17, 23';
        overlayEl.style.backgroundColor = 'rgba(' + rgb + ',' + bgOpacity + ')';
      }
      var iconWrap = rootEl.querySelector('#ex-theme-icon-wrap');
      if (iconWrap) {
        iconWrap.innerHTML = state.theme === 'light'
          ? '<i data-lucide="moon" class="w-4 h-4"></i>'
          : '<i data-lucide="sun" class="w-4 h-4"></i>';
        refreshIcons();
      }
      try {
        localStorage.setItem('quizstudio_exam_theme', state.theme);
      } catch (e) {}
    }

    // =======================================================================
    // SCREEN 1: COZY MODE & SHUFFLE LOBBY
    // =======================================================================
    function renderLobbyScreen() {
      stopTimer();
      var hasAnswersCount = sourceQuestions.filter(function (q) { return Boolean(q.answer); }).length;
      var hasAiCount = sourceQuestions.filter(function (q) { return Boolean(q.reasoning && String(q.reasoning).trim()); }).length;
      var isPractice = state.mode === 'practice';

      rootEl.innerHTML =
        '<div class="qs-exam-root ' + (state.theme === 'light' ? 'qs-light' : 'qs-dark') + (bgImageUrl ? ' qs-has-bg' : '') + '">' +
          getSkyAndBgHtml() +
          '<div class="ex-content-wrap flex flex-col min-h-screen">' +
            '<header class="ex-header sticky top-0 z-30">' +
              '<div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                  (options.allowReturnToStudio
                    ? '<button type="button" id="ex-btn-back-studio" class="ex-btn px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 shrink-0">' +
                        '<i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>' +
                        '<span>Quay lại</span>' +
                      '</button>'
                    : '') +
                  getBrandLogoHtml() +
                  '<span class="font-semibold text-sm truncate">' + escapeHtml(appName) + '</span>' +
                '</div>' +
                '<button type="button" id="ex-btn-theme" class="ex-btn w-9 h-9 rounded-full flex items-center justify-center" title="Chuyển chế độ Sáng (Warm Daylight) / Tối (Midnight)">' +
                  '<span id="ex-theme-icon-wrap"><i data-lucide="' + (state.theme === 'light' ? 'moon' : 'sun') + '" class="w-4 h-4"></i></span>' +
                '</button>' +
              '</div>' +
            '</header>' +

            '<main class="flex-1 flex items-center justify-center p-4 sm:p-6">' +
              '<div class="ex-card w-full max-w-2xl p-6 sm:p-9 space-y-6">' +
                '<div class="space-y-2">' +
                  '<div class="text-xs font-semibold tracking-wide" style="color:var(--ex-gold)">CHẾ ĐỘ TẬP TRUNG</div>' +
                  '<h1 class="text-xl sm:text-2xl font-bold tracking-tight">' + escapeHtml(examTitle) + '</h1>' +
                  '<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ex-secondary">' +
                    '<span class="inline-flex items-center gap-1.5"><i data-lucide="list-ordered" class="w-3.5 h-3.5"></i>' + sourceQuestions.length + ' câu hỏi</span>' +
                    '<span class="inline-flex items-center gap-1.5"><i data-lucide="clock" class="w-3.5 h-3.5"></i>' + durationMinutes + ' phút (Practice)</span>' +
                    '<span class="inline-flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>' + hasAnswersCount + '/' + sourceQuestions.length + ' có đáp án</span>' +
                    (hasAiCount > 0 ? '<span class="inline-flex items-center gap-1.5"><i data-lucide="sparkles" class="w-3.5 h-3.5"></i>' + hasAiCount + ' lời giải AI</span>' : '') +
                  '</div>' +
                '</div>' +

                '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
                  '<button type="button" data-lobby-mode="training" class="ex-lobby-card ' + (!isPractice ? 'selected-training' : '') + ' space-y-2.5">' +
                    '<div class="flex items-center justify-between">' +
                      '<div class="w-10 h-10 rounded-2xl flex items-center justify-center" style="background:var(--ex-correct-bg);border:1px solid var(--ex-correct-border);color:var(--ex-correct-text)">' +
                        '<i data-lucide="book-open-check" class="w-4 h-4"></i>' +
                      '</div>' +
                      '<span class="text-[11px] font-medium" style="color:var(--ex-correct-text)">Không giới hạn giờ</span>' +
                    '</div>' +
                    '<div class="font-bold text-sm">Chế độ Training (Ôn tập)</div>' +
                    '<p class="text-xs ex-secondary leading-relaxed">Chọn đáp án là biết ngay đúng/sai và tự động mở lời giải chi tiết để học thuộc ngay.</p>' +
                  '</button>' +

                  '<button type="button" data-lobby-mode="practice" class="ex-lobby-card ' + (isPractice ? 'selected-practice' : '') + ' space-y-2.5">' +
                    '<div class="flex items-center justify-between">' +
                      '<div class="w-10 h-10 rounded-2xl flex items-center justify-center" style="background:var(--ex-gold-soft);border:1px solid var(--ex-gold-border);color:var(--ex-gold)">' +
                        '<i data-lucide="timer" class="w-4 h-4"></i>' +
                      '</div>' +
                      '<span class="text-[11px] font-medium font-mono" style="color:var(--ex-gold)">' + durationMinutes + ' phút</span>' +
                    '</div>' +
                    '<div class="font-bold text-sm">Chế độ Practice (Thi thử)</div>' +
                    '<p class="text-xs ex-secondary leading-relaxed">Giấu đáp án, có đồng hồ đếm ngược. Nộp bài chấm điểm thang 10 và xem lại câu sai.</p>' +
                  '</button>' +
                '</div>' +

                '<div id="ex-lobby-shuffle-box" class="' + (isPractice ? '' : 'hidden') + ' rounded-2xl p-4 space-y-3 border" style="background:var(--ex-bg-subtle);border-color:var(--ex-border)">' +
                  '<div class="text-xs font-semibold flex items-center gap-2">' +
                    '<i data-lucide="shuffle" class="w-3.5 h-3.5" style="color:var(--ex-gold)"></i>' +
                    '<span>Xáo trộn đề thi (Practice Mode)</span>' +
                  '</div>' +
                  '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                    '<button type="button" id="ex-toggle-shuffle-q" class="ex-btn rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left">' +
                      '<div>' +
                        '<div class="text-xs font-semibold">Xáo thứ tự câu hỏi</div>' +
                        '<div class="text-[11px] ex-muted">Đảo ngẫu nhiên vị trí các câu</div>' +
                      '</div>' +
                      '<span class="ex-switch ' + (state.shuffleQuestions ? 'on' : '') + '"></span>' +
                    '</button>' +
                    '<button type="button" id="ex-toggle-shuffle-opt" class="ex-btn rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left">' +
                      '<div>' +
                        '<div class="text-xs font-semibold">Xáo đáp án A/B/C/D</div>' +
                        '<div class="text-[11px] ex-muted">Tự động map lại đáp án chuẩn</div>' +
                      '</div>' +
                      '<span class="ex-switch ' + (state.shuffleOptions ? 'on' : '') + '"></span>' +
                    '</button>' +
                  '</div>' +
                '</div>' +

                '<div class="flex items-center justify-end pt-1">' +
                  '<button type="button" id="ex-btn-start-now" class="' + (isPractice ? 'ex-btn-gold' : 'ex-btn-sage') + ' px-6 py-3 rounded-full text-sm inline-flex items-center justify-center gap-2">' +
                    '<i data-lucide="play" class="w-4 h-4"></i>' +
                    '<span>' + (isPractice ? 'Bắt đầu Thi thử (Practice)' : 'Bắt đầu Ôn tập (Training)') + '</span>' +
                  '</button>' +
                '</div>' +
              '</div>' +
            '</main>' +
          '</div>' +
        '</div>';

      refreshIcons();
    }

    // =======================================================================
    // SCREEN 2: ACTIVE FOCUS VIEW
    // =======================================================================
    function startSession(mode, doShuffleQ, doShuffleOpt) {
      state.mode = mode || state.mode;
      if (typeof doShuffleQ === 'boolean') state.shuffleQuestions = doShuffleQ;
      if (typeof doShuffleOpt === 'boolean') state.shuffleOptions = doShuffleOpt;

      var applyShuffleQ = state.mode === 'practice' && state.shuffleQuestions;
      var applyShuffleOpt = state.mode === 'practice' && state.shuffleOptions;

      state.questions = cloneAndShuffleQuestions(sourceQuestions, applyShuffleQ, applyShuffleOpt);
      state.answers = {};
      state.flags = {};
      state.openReasonings = {};
      state.submitted = false;
      state.reviewFilter = 'all';
      state.currentSlidePos = 0;
      state.slideDir = 'next';
      state.secondsLeft = totalSeconds;
      state.elapsedSeconds = 0;
      state.screen = 'playing';

      renderPlayingShell();
      updateProgressUI();
      renderPalette();
      renderResultBanner();
      renderQuestions(false);
      startTimer();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateProgressUI() {
      var answered = getAnsweredCount();
      var total = state.questions.length;
      var pct = total > 0 ? Math.round((answered / total) * 100) : 0;

      var bar = rootEl.querySelector('#ex-top-progress-bar');
      if (bar) bar.style.width = pct + '%';

      var badge = rootEl.querySelector('#ex-progress-label');
      if (badge) {
        if (state.mode === 'training') {
          var st = getTrainingStats();
          badge.textContent = answered + '/' + total + ' • Đúng ' + st.correct + ' • Sai ' + st.wrong;
        } else {
          badge.textContent = answered + '/' + total;
        }
      }

      var sideBar = rootEl.querySelector('#ex-side-progress-bar');
      if (sideBar) sideBar.style.width = pct + '%';

      var sideTxt = rootEl.querySelector('#ex-side-progress-text');
      if (sideTxt) sideTxt.textContent = answered + ' / ' + total + ' (' + pct + '%)';

      var trainSummary = rootEl.querySelector('#ex-training-filter-bar');
      if (trainSummary && state.mode === 'training') {
        var ts = getTrainingStats();
        var flagTotal = getFlaggedCount();
        trainSummary.innerHTML =
          '<div class="flex flex-wrap items-center justify-between gap-2.5">' +
            '<div class="flex items-center gap-3.5 text-xs">' +
              '<span class="font-semibold" style="color:var(--ex-correct-text)">Đúng: ' + ts.correct + '</span>' +
              '<span class="font-semibold" style="color:var(--ex-wrong-text)">Sai: ' + ts.wrong + '</span>' +
              '<span class="ex-muted">Còn lại: ' + (total - ts.answered) + '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-review-filter="all" class="ex-filter-pill ' + (state.reviewFilter === 'all' ? 'active' : '') + ' px-3 py-1 rounded-full text-[11px]">Tất cả (' + total + ')</button>' +
              '<button type="button" data-review-filter="wrong" class="ex-filter-pill ' + (state.reviewFilter === 'wrong' ? 'active-wrong' : '') + ' px-3 py-1 rounded-full text-[11px]">Chỉ xem câu sai (' + ts.wrong + ')</button>' +
              '<button type="button" data-review-filter="flagged" class="ex-filter-pill ' + (state.reviewFilter === 'flagged' ? 'active' : '') + ' px-3 py-1 rounded-full text-[11px]">Cắm cờ (' + flagTotal + ')</button>' +
            '</div>' +
          '</div>';
      }
    }

    function renderPalette() {
      var palEl = rootEl.querySelector('#ex-palette-grid');
      if (!palEl) return;
      var filtered = getFilteredQuestions();
      var currentFocusRunId =
        state.viewLayout === 'single' && filtered[state.currentSlidePos]
          ? filtered[state.currentSlidePos].q.runId
          : null;

      var html = '';
      for (var i = 0; i < state.questions.length; i++) {
        var q = state.questions[i];
        var picked = state.answers[q.runId];
        var cls = 'ex-pal-btn';
        if (state.mode === 'training') {
          if (picked) cls += isQuestionCorrect(q) ? ' correct' : ' wrong';
        } else if (state.submitted) {
          cls += isQuestionCorrect(q) ? ' correct' : ' wrong';
        } else if (picked) {
          cls += ' selected';
        }
        if (state.flags[q.runId]) cls += ' flagged';
        if (currentFocusRunId === q.runId) cls += ' current-focus';
        html +=
          '<button type="button" class="' + cls + '" data-jump-q="' + q.runId + '" title="Câu ' + (i + 1) + '">' +
          (i + 1) +
          (state.flags[q.runId] ? '<span class="ex-pal-flag-dot"></span>' : '') +
          '</button>';
      }
      palEl.innerHTML = html;
    }

    function renderResultBanner() {
      var banner = rootEl.querySelector('#ex-result-banner');
      if (!banner) return;
      if (state.mode !== 'practice' || !state.submitted) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
        return;
      }

      var gradeLabel = 'Cần ôn tập thêm';
      var gradeStyle = 'color:var(--ex-wrong-text)';
      if (state.score10 >= 9) {
        gradeLabel = 'Xuất sắc';
        gradeStyle = 'color:var(--ex-correct-text)';
      } else if (state.score10 >= 8) {
        gradeLabel = 'Rất tốt';
        gradeStyle = 'color:var(--ex-correct-text)';
      } else if (state.score10 >= 6.5) {
        gradeLabel = 'Khá tốt';
        gradeStyle = 'color:var(--ex-gold)';
      } else if (state.score10 >= 5) {
        gradeLabel = 'Đạt yêu cầu';
        gradeStyle = 'color:var(--ex-blue)';
      }

      var wrongTotal = state.wrongCount + state.unansweredCount;
      var flagTotal = getFlaggedCount();
      var hasMissingKeys = state.questions.some(function (q) { return !q.answer; });

      banner.classList.remove('hidden');
      banner.innerHTML =
        '<div class="ex-card p-6 sm:p-7 space-y-5">' +
          '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
            '<div class="flex items-center gap-4">' +
              '<div class="w-20 h-20 rounded-2xl flex flex-col items-center justify-center shrink-0" style="background:var(--ex-gold-soft);border:1px solid var(--ex-gold-border)">' +
                '<span class="text-2xl font-bold font-mono tracking-tight" style="color:var(--ex-gold)">' + state.score10.toFixed(2) + '</span>' +
                '<span class="text-[10px] uppercase tracking-wider ex-muted">/ 10 điểm</span>' +
              '</div>' +
              '<div>' +
                '<div class="text-xs font-semibold uppercase tracking-wider" style="' + gradeStyle + '">' + gradeLabel + '</div>' +
                '<h2 class="text-lg sm:text-xl font-bold mt-0.5">Kết quả bài thi thử</h2>' +
                '<p class="text-xs ex-secondary mt-1">Thời gian hoàn thành: <strong class="font-mono">' + formatTime(state.elapsedSeconds) + '</strong></p>' +
              '</div>' +
            '</div>' +
            '<button type="button" id="ex-btn-retry" class="ex-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5">' +
              '<i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>' +
              '<span>Làm lại đề</span>' +
            '</button>' +
          '</div>' +

          '<div class="grid grid-cols-3 gap-3">' +
            '<div class="rounded-2xl p-3.5 border" style="background:var(--ex-correct-bg);border-color:var(--ex-correct-border)">' +
              '<div class="text-[11px] font-medium" style="color:var(--ex-correct-text)">Câu đúng</div>' +
              '<div class="text-xl font-bold font-mono mt-0.5" style="color:var(--ex-correct-text)">' + state.correctCount + '</div>' +
            '</div>' +
            '<div class="rounded-2xl p-3.5 border" style="background:var(--ex-wrong-bg);border-color:var(--ex-wrong-border)">' +
              '<div class="text-[11px] font-medium" style="color:var(--ex-wrong-text)">Câu sai</div>' +
              '<div class="text-xl font-bold font-mono mt-0.5" style="color:var(--ex-wrong-text)">' + state.wrongCount + '</div>' +
            '</div>' +
            '<div class="rounded-2xl p-3.5 border" style="background:var(--ex-bg-subtle);border-color:var(--ex-border)">' +
              '<div class="text-[11px] font-medium ex-muted">Bỏ trống</div>' +
              '<div class="text-xl font-bold font-mono mt-0.5 ex-secondary">' + state.unansweredCount + '</div>' +
            '</div>' +
          '</div>' +

          (hasMissingKeys
            ? '<div class="rounded-2xl px-4 py-2.5 text-xs border" style="background:var(--ex-flag-bg);border-color:var(--ex-flag-border);color:var(--ex-flag-text)">Lưu ý: Một số câu trong đề chưa có đáp án chuẩn.</div>'
            : '') +

          '<div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t" style="border-color:var(--ex-border)">' +
            '<span class="text-xs ex-muted">Lọc xem lại bài:</span>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button type="button" data-review-filter="all" class="ex-filter-pill ' + (state.reviewFilter === 'all' ? 'active' : '') + ' px-3 py-1.5 rounded-full text-xs">Tất cả (' + state.questions.length + ')</button>' +
              '<button type="button" data-review-filter="wrong" class="ex-filter-pill ' + (state.reviewFilter === 'wrong' ? 'active-wrong' : '') + ' px-3 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5">' +
                '<i data-lucide="filter" class="w-3 h-3"></i>' +
                '<span>Chỉ xem câu sai (' + wrongTotal + ')</span>' +
              '</button>' +
              '<button type="button" data-review-filter="flagged" class="ex-filter-pill ' + (state.reviewFilter === 'flagged' ? 'active' : '') + ' px-3 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5">' +
                '<i data-lucide="flag" class="w-3 h-3"></i>' +
                '<span>Đã cắm cờ (' + flagTotal + ')</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    function buildQuestionCardMarkup(q, displayIndex, animClass, justRevealed) {
      var letters = ['A', 'B', 'C', 'D'];
      var picked = state.answers[q.runId] || '';
      var correctAns = q.answer ? String(q.answer).toUpperCase() : '';
      var isRevealed = state.mode === 'training' ? Boolean(picked) : state.submitted;
      var isCorrect = isRevealed && isQuestionCorrect(q);
      var isFlagged = Boolean(state.flags[q.runId]);

      var statusBadge = '';
      if (isRevealed) {
        if (isCorrect) {
          statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border" style="background:var(--ex-correct-bg);border-color:var(--ex-correct-border);color:var(--ex-correct-text)">Chính xác</span>';
        } else if (!picked) {
          statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border" style="background:var(--ex-flag-bg);border-color:var(--ex-flag-border);color:var(--ex-flag-text)">Chưa chọn</span>';
        } else {
          statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border" style="background:var(--ex-wrong-bg);border-color:var(--ex-wrong-border);color:var(--ex-wrong-text)">Chưa đúng</span>';
        }
      }

      var optionsHtml = '';
      for (var j = 0; j < 4; j++) {
        var letter = letters[j];
        var optText = (q.options && q.options[letter] != null) ? q.options[letter] : '';
        var optClass = 'ex-option';
        var tagHtml = '';

        if (!isRevealed) {
          if (picked === letter) optClass += ' is-picked';
        } else {
          if (correctAns === letter) {
            optClass += ' is-correct';
            if (justRevealed) optClass += ' just-revealed';
            tagHtml = '<span class="ml-auto shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border" style="background:var(--ex-correct-bg);border-color:var(--ex-correct-border);color:var(--ex-correct-text)">Đáp án đúng</span>';
          } else if (picked === letter && picked !== correctAns) {
            optClass += ' is-wrong';
            if (justRevealed) optClass += ' just-revealed';
            tagHtml = '<span class="ml-auto shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border" style="background:var(--ex-wrong-bg);border-color:var(--ex-wrong-border);color:var(--ex-wrong-text)">Bạn đã chọn</span>';
          }
        }

        optionsHtml +=
          '<button type="button" class="' + optClass + '" data-pick-q="' + q.runId + '" data-pick-opt="' + letter + '"' + (isRevealed ? ' disabled' : '') + '>' +
            '<span class="ex-opt-badge">' + letter + '</span>' +
            '<span class="text-sm leading-relaxed pt-0.5 flex-1 ex-math-content">' + formatTextWithBreaks(optText || '(Trống)') + '</span>' +
            tagHtml +
          '</button>';
      }

      var reasoningHtml = '';
      if (isRevealed && q.reasoning && String(q.reasoning).trim()) {
        // Start closed if justRevealed so JS animates grid-template-rows smoothly on next frame!
        var shouldBeOpen = !justRevealed && Boolean(state.openReasonings[q.runId]);
        reasoningHtml =
          '<div class="ex-ai-accordion mt-5' + (shouldBeOpen ? ' is-open' : '') + '" data-ai-box="' + q.runId + '">' +
            '<button type="button" class="ex-ai-trigger text-xs font-semibold" data-toggle-ai-box="' + q.runId + '">' +
              '<span class="inline-flex items-center gap-2">' +
                '<i data-lucide="sparkles" class="w-3.5 h-3.5"></i>' +
                '<span>Lời giải chi tiết</span>' +
              '</span>' +
              '<i data-lucide="chevron-down" class="ex-ai-chevron w-4 h-4"></i>' +
            '</button>' +
            '<div class="ex-ai-body">' +
              '<div class="ex-ai-inner">' +
                '<div class="px-4 pb-4 pt-2 text-xs sm:text-sm leading-relaxed ex-secondary border-t ex-math-content" style="border-color:var(--ex-ai-border)">' +
                  formatTextWithBreaks(q.reasoning) +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (isRevealed && state.mode === 'training' && !correctAns) {
        reasoningHtml =
          '<div class="mt-4 px-4 py-2.5 rounded-2xl text-xs border" style="background:var(--ex-flag-bg);border-color:var(--ex-flag-border);color:var(--ex-flag-text)">Câu hỏi này chưa có đáp án chuẩn.</div>';
      }

      return (
        '<article id="ex-question-' + q.runId + '" class="ex-card ex-q-card ' + (animClass || '') + ' p-6 sm:p-7" style="--ex-idx:' + displayIndex + '">' +
          '<div class="flex items-center justify-between gap-2 mb-4">' +
            '<div class="flex items-center gap-2">' +
              '<span class="px-3 py-1 rounded-full text-xs font-mono font-semibold" style="background:var(--ex-gold-soft);color:var(--ex-gold)">Câu ' + (displayIndex + 1) + '</span>' +
              statusBadge +
            '</div>' +
            '<button type="button" class="ex-flag-btn ' + (isFlagged ? 'flagged' : '') + ' px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5" data-flag-q="' + q.runId + '">' +
              '<i data-lucide="flag" class="w-3.5 h-3.5"></i>' +
              '<span>' + (isFlagged ? 'Đã cắm cờ' : 'Cắm cờ') + '</span>' +
            '</button>' +
          '</div>' +
          '<div class="text-[15px] sm:text-base leading-relaxed font-medium mb-5 ex-math-content">' +
            formatTextWithBreaks(q.text || '') +
          '</div>' +
          '<div class="grid grid-cols-1 gap-3">' + optionsHtml + '</div>' +
          reasoningHtml +
        '</article>'
      );
    }

    function renderQuestions(animateSlide) {
      var listEl = rootEl.querySelector('#ex-questions-container');
      if (!listEl) return;

      var filtered = getFilteredQuestions();
      if (filtered.length === 0) {
        var emptyMsg = state.reviewFilter === 'wrong'
          ? 'Tuyệt vời! Bạn chưa có câu sai nào.'
          : 'Không có câu hỏi nào khớp bộ lọc hiện tại.';
        listEl.innerHTML =
          '<div class="ex-card p-10 text-center space-y-3">' +
            '<div class="text-base font-semibold">' + emptyMsg + '</div>' +
            '<button type="button" data-review-filter="all" class="ex-btn px-4 py-2 rounded-full text-xs font-medium">Xem lại tất cả câu hỏi</button>' +
          '</div>';
        refreshIcons();
        return;
      }

      if (state.viewLayout === 'single') {
        if (state.currentSlidePos >= filtered.length) state.currentSlidePos = filtered.length - 1;
        if (state.currentSlidePos < 0) state.currentSlidePos = 0;
        var entry = filtered[state.currentSlidePos];
        var slideCls = animateSlide ? (state.slideDir === 'prev' ? 'anim-slide-prev' : 'anim-slide-next') : 'anim-stagger';
        var navBar =
          '<div class="flex items-center justify-between gap-3 pt-4">' +
            '<button type="button" id="ex-slide-prev" class="ex-btn px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-35 disabled:pointer-events-none"' + (state.currentSlidePos === 0 ? ' disabled' : '') + '>' +
              '<i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>' +
              '<span>Câu trước</span>' +
            '</button>' +
            '<span class="text-xs font-mono ex-muted">' + (state.currentSlidePos + 1) + ' / ' + filtered.length + '</span>' +
            '<button type="button" id="ex-slide-next" class="ex-btn-gold px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5 disabled:opacity-35 disabled:pointer-events-none"' + (state.currentSlidePos === filtered.length - 1 ? ' disabled' : '') + '>' +
              '<span>Câu tiếp theo</span>' +
              '<i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>' +
            '</button>' +
          '</div>';

        listEl.innerHTML = buildQuestionCardMarkup(entry.q, entry.index, slideCls, false) + navBar;
      } else {
        var html = '';
        for (var i = 0; i < filtered.length; i++) {
          html += buildQuestionCardMarkup(filtered[i].q, filtered[i].index, 'anim-stagger', false);
        }
        listEl.innerHTML = html;
      }

      renderKaTeX(listEl);
      refreshIcons();
      renderPalette();
    }

    function rerenderSingleQuestionCard(runId, justRevealed) {
      var idx = -1;
      for (var i = 0; i < state.questions.length; i++) {
        if (state.questions[i].runId === runId) {
          idx = i;
          break;
        }
      }
      if (idx === -1) return;
      var oldEl = rootEl.querySelector('#ex-question-' + runId);
      if (!oldEl) {
        renderQuestions(false);
        return;
      }
      var wrap = document.createElement('div');
      wrap.innerHTML = buildQuestionCardMarkup(state.questions[idx], idx, '', Boolean(justRevealed));
      var nextEl = wrap.firstElementChild;
      oldEl.replaceWith(nextEl);
      renderKaTeX(nextEl);
      refreshIcons();

      // Trigger buttery-smooth grid-template-rows opening on the next frame!
      if (justRevealed && state.openReasonings[runId]) {
        var aiBox = nextEl.querySelector('[data-ai-box="' + runId + '"]');
        if (aiBox) {
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              aiBox.classList.add('is-open');
            });
          });
        }
      }
    }

    function updateSubmitButtonUI() {
      var btn = rootEl.querySelector('#ex-btn-submit');
      var sideBtn = rootEl.querySelector('#ex-btn-submit-side');
      var hideSubmit = state.mode === 'training' || state.submitted;
      if (btn) btn.classList.toggle('hidden', hideSubmit);
      if (sideBtn) sideBtn.classList.toggle('hidden', hideSubmit);
    }

    function submitExam(forceAuto) {
      if (state.submitted || state.mode !== 'practice') return;
      var unanswered = state.questions.length - getAnsweredCount();
      if (!forceAuto && unanswered > 0) {
        var modal = rootEl.querySelector('#ex-submit-modal');
        var msg = rootEl.querySelector('#ex-submit-modal-msg');
        if (msg) {
          msg.textContent = 'Bạn còn ' + unanswered + ' / ' + state.questions.length + ' câu chưa chọn đáp án. Bạn có chắc muốn nộp bài ngay không?';
        }
        if (modal) modal.classList.remove('hidden');
        return;
      }

      stopTimer();
      state.submitted = true;
      var correct = 0;
      var wrong = 0;
      var empty = 0;
      for (var i = 0; i < state.questions.length; i++) {
        var q = state.questions[i];
        var picked = state.answers[q.runId];
        if (!picked) {
          empty++;
          state.openReasonings[q.runId] = true;
        } else if (isQuestionCorrect(q)) {
          correct++;
        } else {
          wrong++;
          state.openReasonings[q.runId] = true;
        }
      }

      state.correctCount = correct;
      state.wrongCount = wrong;
      state.unansweredCount = empty;
      state.score10 = state.questions.length > 0 ? (correct / state.questions.length) * 10 : 0;

      updateTimerUI();
      updateSubmitButtonUI();
      renderResultBanner();
      renderPalette();
      renderQuestions(false);

      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (state.score10 >= 8) {
        fireConfetti();
      }
    }

    function renderPlayingShell() {
      var isTraining = state.mode === 'training';
      var isSingle = state.viewLayout === 'single';

      rootEl.innerHTML =
        '<div class="qs-exam-root ' + (state.theme === 'light' ? 'qs-light' : 'qs-dark') + (bgImageUrl ? ' qs-has-bg' : '') + '">' +
          getSkyAndBgHtml() +
          '<div class="ex-content-wrap">' +
            '<!-- Focus View Header -->' +
            '<header class="ex-header sticky top-0 z-40">' +
              '<div class="max-w-[1360px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                  (options.allowReturnToStudio
                    ? '<button type="button" id="ex-btn-back-studio" class="ex-btn px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 shrink-0">' +
                        '<i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>' +
                        '<span class="hidden md:inline">Thoát</span>' +
                      '</button>'
                    : '') +
                  getBrandLogoHtml() +
                  '<div class="min-w-0">' +
                    '<h1 class="text-sm sm:text-[15px] font-semibold truncate">' + escapeHtml(examTitle) + '</h1>' +
                    '<div class="text-[11px] ex-muted truncate">' +
                      '<strong id="ex-progress-label" class="font-mono">0/' + state.questions.length + '</strong>' +
                    '</div>' +
                  '</div>' +
                '</div>' +

                '<div class="flex items-center gap-1.5 sm:gap-2 shrink-0">' +
                  '<div class="ex-mode-switch hidden sm:inline-flex">' +
                    '<button type="button" data-switch-mode="training" class="ex-mode-tab ' + (isTraining ? 'active-training' : '') + '">' +
                      '<i data-lucide="book-open-check" class="w-3.5 h-3.5"></i>' +
                      '<span>Training</span>' +
                    '</button>' +
                    '<button type="button" data-switch-mode="practice" class="ex-mode-tab ' + (!isTraining ? 'active-practice' : '') + '">' +
                      '<i data-lucide="timer" class="w-3.5 h-3.5"></i>' +
                      '<span>Practice</span>' +
                    '</button>' +
                  '</div>' +

                  '<button type="button" id="ex-btn-toggle-layout" class="ex-btn px-2.5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5" title="Chuyển giữa chế độ Từng câu (trượt ngang) và Danh sách">' +
                    '<i data-lucide="' + (isSingle ? 'rows-3' : 'gallery-horizontal-end') + '" class="w-3.5 h-3.5"></i>' +
                    '<span class="hidden lg:inline">' + (isSingle ? 'Danh sách' : 'Từng câu') + '</span>' +
                  '</button>' +

                  '<button type="button" id="ex-btn-open-lobby" class="ex-btn w-9 h-9 rounded-full flex items-center justify-center" title="Cấu hình chế độ & Xáo trộn">' +
                    '<i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i>' +
                  '</button>' +

                  '<div id="ex-timer-pill" class="ex-timer px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5">' +
                    '<i data-lucide="' + (isTraining ? 'infinity' : 'clock') + '" class="w-3.5 h-3.5"></i>' +
                    '<span id="ex-timer-text">' + (isTraining ? 'Tự do' : formatTime(totalSeconds)) + '</span>' +
                  '</div>' +

                  '<button type="button" id="ex-btn-theme" class="ex-btn w-9 h-9 rounded-full flex items-center justify-center" title="Chuyển chế độ Sáng (Warm Daylight) / Tối (Midnight)">' +
                    '<span id="ex-theme-icon-wrap"><i data-lucide="' + (state.theme === 'light' ? 'moon' : 'sun') + '" class="w-4 h-4"></i></span>' +
                  '</button>' +

                  '<button type="button" id="ex-btn-submit" class="' + (isTraining ? 'hidden ' : '') + 'ex-btn-gold px-4 py-2 rounded-full text-xs inline-flex items-center gap-1.5">' +
                    '<i data-lucide="send" class="w-3.5 h-3.5"></i>' +
                    '<span>Nộp bài</span>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<!-- Milky-Way Progress Track -->' +
              '<div class="w-full h-[3px]" style="background:var(--ex-border)">' +
                '<div id="ex-top-progress-bar" class="h-full w-0 ex-milky-bar"></div>' +
              '</div>' +
            '</header>' +

            '<!-- Exam Main Body -->' +
            '<div class="max-w-[1360px] mx-auto px-4 lg:px-6 py-7 flex flex-col lg:flex-row gap-6">' +
              '<aside class="w-full lg:w-[290px] shrink-0">' +
                '<div class="ex-card p-5 lg:sticky lg:top-24 space-y-4">' +
                  '<div class="flex items-center justify-between">' +
                    '<span class="text-xs font-semibold ex-muted">Bảng câu hỏi</span>' +
                    '<span id="ex-side-progress-text" class="text-[11px] font-mono ex-secondary">0 / ' + state.questions.length + ' (0%)</span>' +
                  '</div>' +

                  '<div class="w-full h-1.5 rounded-full overflow-hidden" style="background:var(--ex-border)">' +
                    '<div id="ex-side-progress-bar" class="h-full w-0 ex-milky-bar"></div>' +
                  '</div>' +

                  '<div id="ex-palette-grid" class="grid grid-cols-6 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[50vh] overflow-y-auto pr-0.5"></div>' +

                  '<div class="pt-3 border-t text-[11px] ex-muted flex flex-wrap items-center gap-x-3 gap-y-1.5" style="border-color:var(--ex-border)">' +
                    (!isTraining ? '<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm" style="background:var(--ex-blue-soft);border:1px solid var(--ex-blue-border)"></span>Đã chọn</span>' : '') +
                    '<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full" style="background:var(--ex-gold)"></span>Cắm cờ</span>' +
                    '<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm" style="background:var(--ex-correct-bg);border:1px solid var(--ex-correct-border)"></span>Đúng</span>' +
                    '<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm" style="background:var(--ex-wrong-bg);border:1px solid var(--ex-wrong-border)"></span>Sai</span>' +
                  '</div>' +

                  (isTraining
                    ? '<button type="button" id="ex-btn-retry" class="ex-btn w-full py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5">' +
                        '<i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>' +
                        '<span>Ôn lại từ đầu</span>' +
                      '</button>'
                    : '<button type="button" id="ex-btn-submit-side" class="ex-btn-gold w-full py-2.5 rounded-full text-xs inline-flex items-center justify-center gap-1.5">' +
                        '<i data-lucide="check-circle-2" class="w-4 h-4"></i>' +
                        '<span>Nộp bài &amp; Chấm điểm</span>' +
                      '</button>') +
                '</div>' +
              '</aside>' +

              '<main class="flex-1 min-w-0 space-y-5 pb-16">' +
                (isTraining ? '<div id="ex-training-filter-bar" class="ex-card px-5 py-3.5"></div>' : '') +
                '<div id="ex-result-banner" class="hidden"></div>' +
                '<div id="ex-questions-container" class="space-y-4"></div>' +
              '</main>' +
            '</div>' +

            '<!-- Confirm Submit Modal -->' +
            '<div id="ex-submit-modal" class="ex-modal-bg hidden fixed inset-0 z-50 flex items-center justify-center p-4">' +
              '<div class="ex-modal-box w-full max-w-md p-6 sm:p-7 space-y-5">' +
                '<div class="flex items-start gap-3.5">' +
                  '<div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style="background:var(--ex-flag-bg);border:1px solid var(--ex-flag-border);color:var(--ex-flag-text)">' +
                    '<i data-lucide="alert-triangle" class="w-5 h-5"></i>' +
                  '</div>' +
                  '<div>' +
                    '<h3 class="text-base font-bold">Xác nhận nộp bài?</h3>' +
                    '<p id="ex-submit-modal-msg" class="text-xs ex-secondary mt-1 leading-relaxed"></p>' +
                  '</div>' +
                '</div>' +
                '<div class="flex items-center justify-end gap-2">' +
                  '<button type="button" id="ex-modal-cancel" class="ex-btn px-4 py-2 rounded-full text-xs font-medium">Làm tiếp</button>' +
                  '<button type="button" id="ex-modal-confirm" class="ex-btn-gold px-5 py-2 rounded-full text-xs">Nộp bài ngay</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      refreshIcons();
    }

    function handleKeyDown(e) {
      if (state.screen !== 'playing' || state.viewLayout !== 'single') return;
      if (e.key === 'ArrowRight') {
        var f1 = getFilteredQuestions();
        if (state.currentSlidePos < f1.length - 1) {
          state.slideDir = 'next';
          state.currentSlidePos++;
          renderQuestions(true);
        }
      } else if (e.key === 'ArrowLeft') {
        if (state.currentSlidePos > 0) {
          state.slideDir = 'prev';
          state.currentSlidePos--;
          renderQuestions(true);
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    // Delegated Event Handlers
    rootEl.onclick = function (e) {
      var target = e.target;

      var lobbyModeBtn = target.closest('[data-lobby-mode]');
      if (lobbyModeBtn) {
        state.mode = lobbyModeBtn.getAttribute('data-lobby-mode') === 'training' ? 'training' : 'practice';
        renderLobbyScreen();
        return;
      }

      if (target.closest('#ex-toggle-shuffle-q')) {
        state.shuffleQuestions = !state.shuffleQuestions;
        renderLobbyScreen();
        return;
      }

      if (target.closest('#ex-toggle-shuffle-opt')) {
        state.shuffleOptions = !state.shuffleOptions;
        renderLobbyScreen();
        return;
      }

      if (target.closest('#ex-btn-start-now')) {
        startSession(state.mode, state.shuffleQuestions, state.shuffleOptions);
        return;
      }

      var switchModeBtn = target.closest('[data-switch-mode]');
      if (switchModeBtn) {
        var nextMode = switchModeBtn.getAttribute('data-switch-mode');
        if (nextMode && nextMode !== state.mode) {
          startSession(nextMode, state.shuffleQuestions, state.shuffleOptions);
        }
        return;
      }

      if (target.closest('#ex-btn-toggle-layout')) {
        state.viewLayout = state.viewLayout === 'single' ? 'list' : 'single';
        state.slideDir = 'next';
        renderPlayingShell();
        updateProgressUI();
        renderResultBanner();
        renderQuestions(state.viewLayout === 'single');
        return;
      }

      if (target.closest('#ex-slide-prev')) {
        if (state.currentSlidePos > 0) {
          state.slideDir = 'prev';
          state.currentSlidePos--;
          renderQuestions(true);
        }
        return;
      }

      if (target.closest('#ex-slide-next')) {
        var fl = getFilteredQuestions();
        if (state.currentSlidePos < fl.length - 1) {
          state.slideDir = 'next';
          state.currentSlidePos++;
          renderQuestions(true);
        }
        return;
      }

      if (target.closest('#ex-btn-open-lobby')) {
        state.screen = 'lobby';
        renderLobbyScreen();
        return;
      }

      // Smooth Accordion Toggle for AI Reasoning
      var aiTrigger = target.closest('[data-toggle-ai-box]');
      if (aiTrigger) {
        var aRunId = Number(aiTrigger.getAttribute('data-toggle-ai-box'));
        var box = rootEl.querySelector('[data-ai-box="' + aRunId + '"]');
        if (box) {
          var nextOpen = !box.classList.contains('is-open');
          box.classList.toggle('is-open', nextOpen);
          state.openReasonings[aRunId] = nextOpen;
        }
        return;
      }

      // Option Pick
      var pickBtn = target.closest('[data-pick-q]');
      if (pickBtn) {
        var runId = Number(pickBtn.getAttribute('data-pick-q'));
        var opt = pickBtn.getAttribute('data-pick-opt');

        if (state.mode === 'training') {
          if (state.answers[runId]) return;
          state.answers[runId] = opt;
          state.openReasonings[runId] = true; // Auto-open smoothly!
          rerenderSingleQuestionCard(runId, true);
          updateProgressUI();
          renderPalette();
          return;
        }

        if (!state.submitted) {
          state.answers[runId] = opt;
          var card = rootEl.querySelector('#ex-question-' + runId);
          if (card) {
            var opts = card.querySelectorAll('[data-pick-opt]');
            for (var k = 0; k < opts.length; k++) {
              opts[k].classList.toggle('is-picked', opts[k].getAttribute('data-pick-opt') === opt);
            }
          }
          updateProgressUI();
          renderPalette();
        }
        return;
      }

      // Flag Toggle
      var flagBtn = target.closest('[data-flag-q]');
      if (flagBtn) {
        var fRunId = Number(flagBtn.getAttribute('data-flag-q'));
        if (state.flags[fRunId]) delete state.flags[fRunId];
        else state.flags[fRunId] = true;
        var isNowFlagged = Boolean(state.flags[fRunId]);
        flagBtn.classList.toggle('flagged', isNowFlagged);
        var labelSpan = flagBtn.querySelector('span');
        if (labelSpan) labelSpan.textContent = isNowFlagged ? 'Đã cắm cờ' : 'Cắm cờ';
        renderPalette();
        updateProgressUI();
        if (state.submitted || state.mode === 'training') {
          if (state.submitted) renderResultBanner();
          if (state.reviewFilter === 'flagged') renderQuestions(false);
          refreshIcons();
        }
        return;
      }

      // Palette Jump
      var jumpBtn = target.closest('[data-jump-q]');
      if (jumpBtn) {
        var jRunId = Number(jumpBtn.getAttribute('data-jump-q'));
        if (state.viewLayout === 'single') {
          var fl2 = getFilteredQuestions();
          var targetPos = -1;
          for (var p = 0; p < fl2.length; p++) {
            if (fl2[p].q.runId === jRunId) {
              targetPos = p;
              break;
            }
          }
          if (targetPos === -1 && state.reviewFilter !== 'all') {
            state.reviewFilter = 'all';
            updateProgressUI();
            renderResultBanner();
            fl2 = getFilteredQuestions();
            for (var p2 = 0; p2 < fl2.length; p2++) {
              if (fl2[p2].q.runId === jRunId) {
                targetPos = p2;
                break;
              }
            }
          }
          if (targetPos >= 0) {
            state.slideDir = targetPos >= state.currentSlidePos ? 'next' : 'prev';
            state.currentSlidePos = targetPos;
            renderQuestions(true);
          }
          return;
        }

        if (state.reviewFilter !== 'all') {
          var existingCard = rootEl.querySelector('#ex-question-' + jRunId);
          if (!existingCard) {
            state.reviewFilter = 'all';
            updateProgressUI();
            renderResultBanner();
            renderQuestions(false);
          }
        }
        var dest = rootEl.querySelector('#ex-question-' + jRunId);
        if (dest) dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      var filterBtn = target.closest('[data-review-filter]');
      if (filterBtn) {
        state.reviewFilter = filterBtn.getAttribute('data-review-filter') || 'all';
        state.currentSlidePos = 0;
        updateProgressUI();
        renderResultBanner();
        renderQuestions(true);
        return;
      }

      if (target.closest('#ex-btn-theme')) {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        applyTheme();
        return;
      }

      if (target.closest('#ex-btn-submit') || target.closest('#ex-btn-submit-side')) {
        submitExam(false);
        return;
      }

      if (target.closest('#ex-modal-cancel')) {
        var m1 = rootEl.querySelector('#ex-submit-modal');
        if (m1) m1.classList.add('hidden');
        return;
      }

      if (target.closest('#ex-modal-confirm')) {
        var m2 = rootEl.querySelector('#ex-submit-modal');
        if (m2) m2.classList.add('hidden');
        submitExam(true);
        return;
      }

      if (target.closest('#ex-btn-retry')) {
        startSession(state.mode, state.shuffleQuestions, state.shuffleOptions);
        return;
      }

      if (target.closest('#ex-btn-back-studio') && typeof options.onReturnToStudio === 'function') {
        stopTimer();
        document.removeEventListener('keydown', handleKeyDown);
        options.onReturnToStudio();
        return;
      }
    };

    if (state.screen === 'playing') {
      startSession(state.mode, state.shuffleQuestions, state.shuffleOptions);
    } else {
      renderLobbyScreen();
    }

    if (typeof window.renderMathInElement !== 'function') {
      window.addEventListener('load', function () {
        var listEl = rootEl.querySelector('#ex-questions-container');
        renderKaTeX(listEl);
      }, { once: true });
    }

    return {
      destroy: function () {
        stopTimer();
        document.removeEventListener('keydown', handleKeyDown);
        rootEl.onclick = null;
        rootEl.innerHTML = '';
      },
    };
  }

  function ensureExamStylesInjected() {
    if (document.getElementById('quizstudio-exam-styles')) return;
    var style = document.createElement('style');
    style.id = 'quizstudio-exam-styles';
    style.textContent = getExamCSS();
    document.head.appendChild(style);
  }

  function mountExamPlayer(container, quizData, options) {
    ensureExamStylesInjected();
    return bootExamPlayer(container, quizData, options);
  }

  function generateStandaloneHTML(quizData) {
    var branding = (quizData && quizData.branding) || null;
    var appName = (branding && branding.appName) ? String(branding.appName) : 'QuizStudio';
    var faviconTag = (branding && branding.logoDataUrl)
      ? `<link rel="icon" href="${String(branding.logoDataUrl).replace(/"/g, '&quot;')}" />`
      : '';

    var safeTitle = String((quizData && quizData.title) || 'Đề thi trắc nghiệm')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    var safeAppName = appName
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    var safeJson = JSON.stringify(quizData)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeTitle} — ${safeAppName}</title>
  ${faviconTag}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"><\/script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"><\/script>
  <script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"><\/script>
  <style>${getExamCSS()}</style>
</head>
<body class="m-0 p-0 antialiased">
  <div id="exam-root"></div>
  <script>
    const QUIZ_DATA = ${safeJson};
    const bootExamPlayer = ${bootExamPlayer.toString()};
    document.addEventListener('DOMContentLoaded', function () {
      bootExamPlayer(document.getElementById('exam-root'), QUIZ_DATA, { allowReturnToStudio: false });
    });
  <\/script>
</body>
</html>`;
  }

  global.QuizTemplate = {
    mountExamPlayer: mountExamPlayer,
    generateStandaloneHTML: generateStandaloneHTML,
    prepareExamQuestions: prepareExamQuestions,
  };
})(window);
