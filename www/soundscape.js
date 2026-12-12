/**
 * QuizStudio v1.3 — Cozy Soundscape & Music Player
 * Persistent floating observatory audio widget running across Import, Studio, Library & Focus Exam views.
 *   1. Offline Procedural Web Audio API Mixer (0 KB audio assets):
 *      - Rain (Mưa đêm), Deep Space Drone (Không gian dịu), Brown Noise, Night Wind (Gió nhẹ) + Master Volume
 *   2. Local Audio Playlist (.mp3, .wav, .m4a, .ogg): Play/Pause, Prev/Next, Loop, Seek, Volume
 *   3. YouTube Online Background Player: URL/ID extractor + compact YouTube IFrame Player API + Play/Pause
 */
(function (global) {
  'use strict';

  // =========================================================================
  // YOUTUBE VIDEO ID EXTRACTOR (Pure helper, exposed for unit testing)
  // =========================================================================
  function extractYouTubeVideoId(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;

    // Direct 11-char video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./i, '').toLowerCase();

      if (host === 'youtu.be') {
        const seg = url.pathname.split('/').filter(Boolean)[0];
        return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
      }

      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        const vParam = url.searchParams.get('v');
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

        const parts = url.pathname.split('/').filter(Boolean);
        // /embed/ID, /shorts/ID, /live/ID, /v/ID
        if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
          if (/^[a-zA-Z0-9_-]{11}$/.test(parts[1])) return parts[1];
        }
      }
    } catch (e) {
      // Fallback regex
    }

    const fallback = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
    return fallback ? fallback[1] : null;
  }

  function buildYouTubeEmbedConfig(videoId, loc) {
    const locationObj = loc || (typeof window !== 'undefined' ? window.location : null);
    const protocol = (locationObj && locationObj.protocol) ? String(locationObj.protocol).toLowerCase() : '';
    const isFileProtocol = protocol === 'file:';
    const isHttpOrHttps = protocol === 'http:' || protocol === 'https:';
    const origin = (isHttpOrHttps && locationObj && locationObj.origin && locationObj.origin !== 'null')
      ? locationObj.origin
      : '';

    const playerVars = {
      autoplay: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      enablejsapi: 1,
    };

    if (origin) {
      playerVars.origin = origin;
    }

    const params = new URLSearchParams();
    Object.keys(playerVars).forEach((k) => params.set(k, String(playerVars[k])));

    return {
      isFileProtocol,
      isHttpOrHttps,
      playerVars,
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`,
    };
  }

  // =========================================================================
  // PROCEDURAL WEB AUDIO API ENGINE (OFFLINE, 0 KB AUDIO FILES)
  // =========================================================================
  function createAmbientEngine() {
    let ctx = null;
    let masterGain = null;
    let isMuted = false;
    let masterVolume = 0.7;

    const channelGains = {};
    const channelLevels = {
      rain: 0,
      space: 0,
      brown: 0,
      wind: 0,
    };
    const channelLastNonZero = {
      rain: 0.45,
      space: 0.4,
      brown: 0.35,
      wind: 0.4,
    };

    function createLoopingNoiseBuffer(audioCtx, type, seconds = 4) {
      const sampleRate = audioCtx.sampleRate;
      const length = Math.floor(sampleRate * seconds);
      const buffer = audioCtx.createBuffer(2, length, sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        if (type === 'brown') {
          let last = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.1;
          }
        } else if (type === 'pink') {
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
            b6 = white * 0.115926;
          }
        } else {
          for (let i = 0; i < length; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.5;
          }
        }

        // Crossfade loop seam (~120ms) for click-free infinite looping
        const fadeSamples = Math.min(Math.floor(sampleRate * 0.12), Math.floor(length / 8));
        for (let i = 0; i < fadeSamples; i++) {
          const t = i / fadeSamples;
          data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
        }
      }
      return buffer;
    }

    function ensureInitialized() {
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        return true;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : masterVolume;
      masterGain.connect(ctx.destination);

      const pinkBuf = createLoopingNoiseBuffer(ctx, 'pink', 5);
      const brownBuf = createLoopingNoiseBuffer(ctx, 'brown', 5);

      // ---------------------------------------------------------------------
      // 1. Mưa đêm (Rain) — Layered warm rainfall + subtle shower sway
      // ---------------------------------------------------------------------
      const rainOut = ctx.createGain();
      rainOut.gain.value = 0;
      rainOut.connect(masterGain);

      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = pinkBuf;
      rainSrc.loop = true;

      const rainBand = ctx.createBiquadFilter();
      rainBand.type = 'bandpass';
      rainBand.frequency.value = 1150;
      rainBand.Q.value = 0.55;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = 'lowpass';
      rainLowpass.frequency.value = 3200;

      const rainPatterFilter = ctx.createBiquadFilter();
      rainPatterFilter.type = 'lowpass';
      rainPatterFilter.frequency.value = 440;
      const rainPatterGain = ctx.createGain();
      rainPatterGain.gain.value = 0.55;

      const rainSwayGain = ctx.createGain();
      rainSwayGain.gain.value = 0.85;
      const rainLfo = ctx.createOscillator();
      rainLfo.type = 'sine';
      rainLfo.frequency.value = 0.11;
      const rainLfoDepth = ctx.createGain();
      rainLfoDepth.gain.value = 0.14;
      rainLfo.connect(rainLfoDepth);
      rainLfoDepth.connect(rainSwayGain.gain);

      rainSrc.connect(rainBand);
      rainBand.connect(rainLowpass);
      rainLowpass.connect(rainSwayGain);
      rainSrc.connect(rainPatterFilter);
      rainPatterFilter.connect(rainPatterGain);
      rainPatterGain.connect(rainSwayGain);
      rainSwayGain.connect(rainOut);

      rainSrc.start();
      rainLfo.start();
      channelGains.rain = rainOut;

      // ---------------------------------------------------------------------
      // 2. Tiếng không gian dịu (Deep Space Drone) — Warm harmonic breathing pad
      // ---------------------------------------------------------------------
      const spaceOut = ctx.createGain();
      spaceOut.gain.value = 0;
      spaceOut.connect(masterGain);

      const spaceFilter = ctx.createBiquadFilter();
      spaceFilter.type = 'lowpass';
      spaceFilter.frequency.value = 340;
      spaceFilter.Q.value = 1.2;
      spaceFilter.connect(spaceOut);

      // Slow cosmic filter breath
      const spaceLfo = ctx.createOscillator();
      spaceLfo.type = 'sine';
      spaceLfo.frequency.value = 0.065;
      const spaceLfoGain = ctx.createGain();
      spaceLfoGain.gain.value = 135;
      spaceLfo.connect(spaceLfoGain);
      spaceLfoGain.connect(spaceFilter.frequency);
      spaceLfo.start();

      const droneSpecs = [
        { freq: 55.0, type: 'sine', amp: 0.24 },      // A1 warm sub
        { freq: 110.0, type: 'triangle', amp: 0.14 }, // A2 body
        { freq: 164.81, type: 'sine', amp: 0.11 },    // E3 gentle fifth
        { freq: 220.45, type: 'sine', amp: 0.07 },    // A3 detuned shimmer
      ];

      droneSpecs.forEach((spec) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = spec.type;
        osc.frequency.value = spec.freq;
        g.gain.value = spec.amp;
        osc.connect(g);
        g.connect(spaceFilter);
        osc.start();
      });
      channelGains.space = spaceOut;

      // ---------------------------------------------------------------------
      // 3. Brown Noise — Deep velvety concentration rumble
      // ---------------------------------------------------------------------
      const brownOut = ctx.createGain();
      brownOut.gain.value = 0;
      brownOut.connect(masterGain);

      const brownSrc = ctx.createBufferSource();
      brownSrc.buffer = brownBuf;
      brownSrc.loop = true;

      const brownLowpass = ctx.createBiquadFilter();
      brownLowpass.type = 'lowpass';
      brownLowpass.frequency.value = 460;

      brownSrc.connect(brownLowpass);
      brownLowpass.connect(brownOut);
      brownSrc.start();
      channelGains.brown = brownOut;

      // ---------------------------------------------------------------------
      // 4. Gió nhẹ (Night Wind) — Sweeping resonant observatory breeze
      // ---------------------------------------------------------------------
      const windOut = ctx.createGain();
      windOut.gain.value = 0;
      windOut.connect(masterGain);

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = pinkBuf;
      windSrc.loop = true;

      const windBand = ctx.createBiquadFilter();
      windBand.type = 'bandpass';
      windBand.frequency.value = 300;
      windBand.Q.value = 2.6;

      const windSwell = ctx.createGain();
      windSwell.gain.value = 0.75;

      const windFreqLfo = ctx.createOscillator();
      windFreqLfo.type = 'sine';
      windFreqLfo.frequency.value = 0.08;
      const windFreqDepth = ctx.createGain();
      windFreqDepth.gain.value = 140;
      windFreqLfo.connect(windFreqDepth);
      windFreqDepth.connect(windBand.frequency);

      const windAmpLfo = ctx.createOscillator();
      windAmpLfo.type = 'sine';
      windAmpLfo.frequency.value = 0.055;
      const windAmpDepth = ctx.createGain();
      windAmpDepth.gain.value = 0.28;
      windAmpLfo.connect(windAmpDepth);
      windAmpDepth.connect(windSwell.gain);

      windSrc.connect(windBand);
      windBand.connect(windSwell);
      windSwell.connect(windOut);

      windSrc.start();
      windFreqLfo.start();
      windAmpLfo.start();
      channelGains.wind = windOut;

      return true;
    }

    function setChannelLevel(name, level) {
      const clamped = Math.max(0, Math.min(1, Number(level) || 0));
      channelLevels[name] = clamped;
      if (clamped > 0.01) {
        channelLastNonZero[name] = clamped;
        if (isMuted) isMuted = false;
        ensureInitialized();
      }
      if (ctx && channelGains[name]) {
        const now = ctx.currentTime;
        // Exponential-feeling curve for natural hearing volume
        const shaped = clamped * clamped * 0.9;
        channelGains[name].gain.setTargetAtTime(shaped, now, 0.06);
      }
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : masterVolume, ctx.currentTime, 0.05);
      }
    }

    function toggleChannel(name) {
      if (channelLevels[name] > 0.01) {
        setChannelLevel(name, 0);
      } else {
        setChannelLevel(name, channelLastNonZero[name] || 0.4);
      }
      return channelLevels[name];
    }

    function setMasterVolume(vol) {
      masterVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      if (ctx && masterGain && !isMuted) {
        masterGain.gain.setTargetAtTime(masterVolume, ctx.currentTime, 0.05);
      }
    }

    function setMuted(muted) {
      isMuted = Boolean(muted);
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : masterVolume, ctx.currentTime, 0.05);
      }
    }

    function stopAllChannels() {
      ['rain', 'space', 'brown', 'wind'].forEach((k) => setChannelLevel(k, 0));
    }

    function getActiveChannelNames() {
      if (isMuted || masterVolume <= 0.01) return [];
      const labels = {
        rain: 'Mưa đêm',
        space: 'Không gian',
        brown: 'Brown Noise',
        wind: 'Gió nhẹ',
      };
      return Object.keys(channelLevels)
        .filter((k) => channelLevels[k] > 0.01)
        .map((k) => labels[k]);
    }

    return {
      setChannelLevel,
      toggleChannel,
      setMasterVolume,
      setMuted,
      stopAllChannels,
      getActiveChannelNames,
      getLevels: () => Object.assign({}, channelLevels),
      getMasterVolume: () => masterVolume,
      isMuted: () => isMuted,
      isPlaying: () => !isMuted && masterVolume > 0.01 && Object.values(channelLevels).some((v) => v > 0.01),
    };
  }

  // =========================================================================
  // MAIN WIDGET CONTROLLER
  // =========================================================================
  function initSoundscapeWidget() {
    const widget = document.getElementById('cozy-sound-widget');
    if (!widget) return;

    const $ = (sel) => widget.querySelector(sel);
    const $$ = (sel) => Array.from(widget.querySelectorAll(sel));

    const ambient = createAmbientEngine();

    // Local Audio State
    const localAudio = new Audio();
    localAudio.preload = 'metadata';
    const localState = {
      tracks: [], // { id, name, url }
      currentIndex: -1,
      isPlaying: false,
      loopMode: 'all', // 'all' | 'one' | 'off'
      volume: 0.8,
    };
    localAudio.volume = localState.volume;

    // YouTube State
    const ytState = {
      videoId: '',
      player: null,
      apiLoading: false,
      apiReady: false,
      isPlaying: false,
    };

    const uiState = {
      expanded: false,
      activeTab: 'ambient', // 'ambient' | 'local' | 'youtube'
    };

    // DOM Elements inside #cozy-sound-widget
    const els = {
      pillBtn: $('#sound-pill-toggle'),
      pillWave: $('#sound-pill-wave'),
      pillStatus: $('#sound-pill-status'),
      panel: $('#sound-panel'),
      btnClose: $('#sound-btn-close'),
      btnQuickMute: $('#sound-btn-quick-mute'),
      tabs: $$('[data-sound-tab]'),
      panes: $$('[data-sound-pane]'),

      // Ambient
      masterSlider: $('#amb-master-vol'),
      masterVal: $('#amb-master-val'),
      btnPresetCozy: $('#amb-preset-cozy'),
      btnPresetStop: $('#amb-preset-stop'),

      // Local
      localFileInput: $('#local-audio-input'),
      btnLocalAdd: $('#local-btn-add'),
      localNowTitle: $('#local-now-title'),
      localNowMeta: $('#local-now-meta'),
      localSeek: $('#local-seek-bar'),
      localCurTime: $('#local-cur-time'),
      localDurTime: $('#local-dur-time'),
      btnLocalPrev: $('#local-btn-prev'),
      btnLocalPlay: $('#local-btn-play'),
      btnLocalNext: $('#local-btn-next'),
      btnLocalLoop: $('#local-btn-loop'),
      localVol: $('#local-vol-slider'),
      localPlaylist: $('#local-playlist'),

      // YouTube
      ytFileNotice: $('#yt-file-notice'),
      ytInput: $('#yt-url-input'),
      btnYtLoad: $('#yt-btn-load'),
      ytPlayerWrap: $('#yt-player-wrap'),
      ytPlayerMount: $('#yt-player-mount'),
      ytEmptyHint: $('#yt-empty-hint'),
      ytControlsBar: $('#yt-controls-bar'),
      btnYtPlayPause: $('#yt-btn-playpause'),
      btnYtClear: $('#yt-btn-clear'),
      ytStatusText: $('#yt-status-text'),
    };

    function refreshIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try {
          window.lucide.createIcons();
        } catch (e) {}
      }
    }

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatSec(sec) {
      if (!isFinite(sec) || sec < 0) return '00:00';
      const s = Math.floor(sec);
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m < 10 ? '0' + m : m}:${r < 10 ? '0' + r : r}`;
    }

    // =======================================================================
    // PILL STATUS & ANIMATED SOUND WAVE SYNC
    // =======================================================================
    function syncGlobalPlaybackUI() {
      const ambNames = ambient.getActiveChannelNames();
      const ambOn = ambNames.length > 0;
      const localOn = localState.isPlaying;
      const ytOn = ytState.isPlaying;
      const anyPlaying = ambOn || localOn || ytOn;

      els.pillBtn.classList.toggle('is-playing', anyPlaying);
      els.pillWave.classList.toggle('active', anyPlaying);

      if (localOn && localState.tracks[localState.currentIndex]) {
        els.pillStatus.textContent = localState.tracks[localState.currentIndex].name;
      } else if (ytOn) {
        els.pillStatus.textContent = 'YouTube đang phát';
      } else if (ambOn) {
        els.pillStatus.textContent = ambNames.slice(0, 2).join(' · ');
      } else {
        els.pillStatus.textContent = 'Âm thanh';
      }

      if (els.btnQuickMute) {
        const muted = ambient.isMuted();
        els.btnQuickMute.innerHTML = muted
          ? '<i data-lucide="volume-x" class="w-3.5 h-3.5 text-[#D97777]"></i>'
          : '<i data-lucide="volume-2" class="w-3.5 h-3.5 text-[#E6B87D]"></i>';
        els.btnQuickMute.title = muted ? 'Bật lại âm thanh môi trường' : 'Tắt tiếng nhanh môi trường';
        refreshIcons();
      }
    }

    function setExpanded(next) {
      uiState.expanded = Boolean(next);
      els.panel.classList.toggle('is-open', uiState.expanded);
      els.pillBtn.setAttribute('aria-expanded', String(uiState.expanded));
    }

    function switchSoundTab(tab) {
      uiState.activeTab = tab;
      els.tabs.forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-sound-tab') === tab);
      });
      els.panes.forEach((pane) => {
        const isTarget = pane.getAttribute('data-sound-pane') === tab;
        // Keep YouTube pane mounted (just visually collapsed via CSS class) so iframe never stops!
        if (pane.getAttribute('data-sound-pane') === 'youtube') {
          pane.classList.toggle('yt-pane-hidden', !isTarget);
        } else {
          pane.classList.toggle('hidden', !isTarget);
        }
      });
    }

    // =======================================================================
    // AMBIENT MIXER UI SYNC
    // =======================================================================
    function syncAmbientSlidersUI() {
      const levels = ambient.getLevels();
      Object.keys(levels).forEach((ch) => {
        const pct = Math.round(levels[ch] * 100);
        const slider = widget.querySelector(`[data-amb-slider="${ch}"]`);
        const valEl = widget.querySelector(`[data-amb-val="${ch}"]`);
        const row = widget.querySelector(`[data-amb-row="${ch}"]`);
        if (slider && document.activeElement !== slider) slider.value = String(pct);
        if (valEl) valEl.textContent = `${pct}%`;
        if (row) row.classList.toggle('is-active', pct > 0 && !ambient.isMuted());
      });

      const mPct = Math.round(ambient.getMasterVolume() * 100);
      if (els.masterSlider && document.activeElement !== els.masterSlider) {
        els.masterSlider.value = String(mPct);
      }
      if (els.masterVal) els.masterVal.textContent = `${mPct}%`;

      syncGlobalPlaybackUI();
    }

    // =======================================================================
    // LOCAL AUDIO PLAYLIST ENGINE
    // =======================================================================
    function renderLocalPlaylist() {
      const hasTracks = localState.tracks.length > 0;
      const current = localState.tracks[localState.currentIndex];

      els.localNowTitle.textContent = current ? current.name : 'Chưa chọn bản nhạc nào';
      els.localNowMeta.textContent = hasTracks
        ? `Bài ${Math.max(1, localState.currentIndex + 1)} / ${localState.tracks.length} • ${localState.isPlaying ? 'Đang phát' : 'Tạm dừng'}`
        : 'Hỗ trợ .mp3, .wav, .m4a, .ogg';

      els.btnLocalPlay.innerHTML = localState.isPlaying
        ? '<i data-lucide="pause" class="w-4 h-4"></i>'
        : '<i data-lucide="play" class="w-4 h-4"></i>';
      els.btnLocalPlay.disabled = !hasTracks;
      els.btnLocalPrev.disabled = !hasTracks;
      els.btnLocalNext.disabled = !hasTracks;

      const loopTitles = {
        all: 'Lặp toàn bộ danh sách',
        one: 'Lặp lại 1 bài',
        off: 'Không lặp',
      };
      els.btnLocalLoop.classList.toggle('is-active', localState.loopMode !== 'off');
      els.btnLocalLoop.title = loopTitles[localState.loopMode];
      els.btnLocalLoop.innerHTML = localState.loopMode === 'one'
        ? '<i data-lucide="repeat-1" class="w-3.5 h-3.5"></i>'
        : '<i data-lucide="repeat" class="w-3.5 h-3.5"></i>';

      if (!hasTracks) {
        els.localPlaylist.innerHTML =
          '<div class="py-5 text-center text-[11px] text-[#6C7485]">Thêm file nhạc từ máy để phát nền khi học bài.</div>';
      } else {
        els.localPlaylist.innerHTML = localState.tracks
          .map((t, idx) => {
            const active = idx === localState.currentIndex;
            return `
              <div class="sound-track-row ${active ? 'is-current' : ''}" data-play-track="${idx}">
                <span class="text-[10px] font-mono text-[#6C7485] w-4 shrink-0">${idx + 1}</span>
                <span class="text-xs truncate flex-1 ${active ? 'text-[#E6B87D] font-medium' : 'text-[#F2EFE9]'}">${escapeHtml(t.name)}</span>
                <button type="button" data-remove-track="${t.id}" class="text-[#6C7485] hover:text-[#D97777] p-1 shrink-0" title="Xóa khỏi danh sách">
                  <i data-lucide="x" class="w-3 h-3"></i>
                </button>
              </div>
            `;
          })
          .join('');
      }

      refreshIcons();
      syncGlobalPlaybackUI();
    }

    function playLocalTrackAt(index, autoPlay = true) {
      if (index < 0 || index >= localState.tracks.length) return;
      localState.currentIndex = index;
      localAudio.src = localState.tracks[index].url;
      localAudio.load();
      if (autoPlay) {
        localAudio.play().catch(() => {});
      }
      renderLocalPlaylist();
    }

    function addLocalAudioFiles(fileList) {
      const files = Array.from(fileList || []).filter((f) =>
        (f.type && f.type.startsWith('audio/')) || /\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(f.name || '')
      );
      if (files.length === 0) return;

      const wasEmpty = localState.tracks.length === 0;
      files.forEach((file) => {
        const cleanName = (file.name || 'Bản nhạc').replace(/\.[^.]+$/, '');
        localState.tracks.push({
          id: `trk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          url: URL.createObjectURL(file),
        });
      });

      if (wasEmpty) {
        playLocalTrackAt(0, true);
      } else {
        renderLocalPlaylist();
      }
    }

    localAudio.addEventListener('play', () => {
      localState.isPlaying = true;
      renderLocalPlaylist();
    });

    localAudio.addEventListener('pause', () => {
      localState.isPlaying = false;
      renderLocalPlaylist();
    });

    localAudio.addEventListener('timeupdate', () => {
      const cur = localAudio.currentTime || 0;
      const dur = localAudio.duration || 0;
      els.localCurTime.textContent = formatSec(cur);
      els.localDurTime.textContent = formatSec(dur);
      if (dur > 0 && document.activeElement !== els.localSeek) {
        els.localSeek.value = String(Math.round((cur / dur) * 1000));
      }
    });

    localAudio.addEventListener('ended', () => {
      if (localState.loopMode === 'one') {
        localAudio.currentTime = 0;
        localAudio.play().catch(() => {});
        return;
      }
      if (localState.currentIndex + 1 < localState.tracks.length) {
        playLocalTrackAt(localState.currentIndex + 1, true);
      } else if (localState.loopMode === 'all' && localState.tracks.length > 0) {
        playLocalTrackAt(0, true);
      } else {
        localState.isPlaying = false;
        renderLocalPlaylist();
      }
    });

    // =======================================================================
    // YOUTUBE IFRAME BACKGROUND PLAYER
    // =======================================================================
    function syncYouTubeButtonUI() {
      if (!els.btnYtPlayPause) return;
      els.btnYtPlayPause.innerHTML = ytState.isPlaying
        ? '<i data-lucide="pause" class="w-3.5 h-3.5"></i><span>Tạm dừng</span>'
        : '<i data-lucide="play" class="w-3.5 h-3.5"></i><span>Phát nhạc</span>';
      if (els.ytStatusText) {
        els.ytStatusText.textContent = ytState.videoId
          ? (ytState.isPlaying ? 'Đang phát từ YouTube' : 'Đã tải video (sẵn sàng phát)')
          : '';
      }
      refreshIcons();
      syncGlobalPlaybackUI();
    }

    function ensureYouTubeApiLoaded(onReady) {
      if (window.YT && typeof window.YT.Player === 'function') {
        ytState.apiReady = true;
        onReady();
        return;
      }

      const prevCb = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        ytState.apiReady = true;
        if (typeof prevCb === 'function') prevCb();
        onReady();
      };

      if (!ytState.apiLoading) {
        ytState.apiLoading = true;
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    function isRunningOnFileProtocol() {
      return Boolean(window.location && window.location.protocol === 'file:');
    }

    function syncYouTubeFileNotice() {
      const onFile = isRunningOnFileProtocol();
      if (els.ytFileNotice) {
        els.ytFileNotice.classList.toggle('hidden', !onFile);
      }
    }

    function loadYouTubeVideo(rawInput) {
      if (isRunningOnFileProtocol()) {
        syncYouTubeFileNotice();
        if (els.ytStatusText) {
          els.ytStatusText.textContent = 'Cần chạy qua localhost hoặc HTTPS để phát YouTube.';
        }
        return;
      }

      const vid = extractYouTubeVideoId(rawInput);
      if (!vid) {
        if (els.ytStatusText) {
          els.ytStatusText.textContent = 'Link YouTube chưa hợp lệ. Hãy dán link youtube.com hoặc youtu.be.';
        }
        return;
      }

      const cfg = buildYouTubeEmbedConfig(vid, window.location);

      ytState.videoId = vid;
      els.ytEmptyHint.classList.add('hidden');
      els.ytPlayerWrap.classList.remove('hidden');
      els.ytControlsBar.classList.remove('hidden');
      els.ytStatusText.textContent = 'Đang kết nối YouTube Player...';

      if (ytState.player && typeof ytState.player.loadVideoById === 'function') {
        ytState.player.loadVideoById(vid);
        ytState.isPlaying = true;
        syncYouTubeButtonUI();
        return;
      }

      // Create the <iframe> explicitly with required referrerpolicy & allow BEFORE loading
      // so YouTube never triggers Error 153 ("Video player configuration error").
      els.ytPlayerMount.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.id = 'yt-iframe-target';
      iframe.width = '100%';
      iframe.height = '148';
      iframe.title = 'QuizStudio YouTube Background Player';
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      iframe.setAttribute('allowfullscreen', '');
      iframe.src = cfg.embedUrl;
      els.ytPlayerMount.appendChild(iframe);

      ensureYouTubeApiLoaded(() => {
        if (!ytState.videoId) return;
        const targetIframe = document.getElementById('yt-iframe-target');
        if (!targetIframe) return;

        ytState.player = new window.YT.Player(targetIframe, {
          playerVars: cfg.playerVars,
          events: {
            onReady: (ev) => {
              const el = ev.target && typeof ev.target.getIframe === 'function' ? ev.target.getIframe() : targetIframe;
              if (el) {
                el.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                el.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
              }
              ev.target.playVideo();
              syncYouTubeButtonUI();
            },
            onStateChange: (ev) => {
              // YT.PlayerState.PLAYING === 1
              ytState.isPlaying = ev.data === 1;
              syncYouTubeButtonUI();
            },
            onError: (ev) => {
              ytState.isPlaying = false;
              syncYouTubeButtonUI();
              if (els.ytStatusText) {
                els.ytStatusText.textContent = `Video không cho phát nhúng (Mã lỗi ${ev.data}). Hãy thử link khác.`;
              }
            },
          },
        });
      });
    }

    function clearYouTubePlayer() {
      ytState.videoId = '';
      ytState.isPlaying = false;
      if (ytState.player && typeof ytState.player.destroy === 'function') {
        try {
          ytState.player.destroy();
        } catch (e) {}
      }
      ytState.player = null;
      els.ytPlayerMount.innerHTML = '';
      els.ytInput.value = '';
      els.ytPlayerWrap.classList.add('hidden');
      els.ytControlsBar.classList.add('hidden');
      els.ytEmptyHint.classList.remove('hidden');
      syncYouTubeButtonUI();
    }

    // =======================================================================
    // EVENT BINDINGS
    // =======================================================================
    els.pillBtn.addEventListener('click', () => setExpanded(!uiState.expanded));
    els.btnClose.addEventListener('click', () => setExpanded(false));

    els.btnQuickMute.addEventListener('click', () => {
      ambient.setMuted(!ambient.isMuted());
      syncAmbientSlidersUI();
    });

    els.tabs.forEach((btn) => {
      btn.addEventListener('click', () => switchSoundTab(btn.getAttribute('data-sound-tab')));
    });

    // Ambient channel sliders & icon toggles
    $$('[data-amb-slider]').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const ch = slider.getAttribute('data-amb-slider');
        ambient.setChannelLevel(ch, Number(e.target.value) / 100);
        syncAmbientSlidersUI();
      });
    });

    $$('[data-amb-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.getAttribute('data-amb-toggle');
        ambient.toggleChannel(ch);
        syncAmbientSlidersUI();
      });
    });

    els.masterSlider.addEventListener('input', (e) => {
      ambient.setMasterVolume(Number(e.target.value) / 100);
      syncAmbientSlidersUI();
    });

    els.btnPresetCozy.addEventListener('click', () => {
      ambient.setMuted(false);
      ambient.setChannelLevel('rain', 0.42);
      ambient.setChannelLevel('space', 0.34);
      ambient.setChannelLevel('brown', 0.2);
      ambient.setChannelLevel('wind', 0.16);
      syncAmbientSlidersUI();
    });

    els.btnPresetStop.addEventListener('click', () => {
      ambient.stopAllChannels();
      syncAmbientSlidersUI();
    });

    // Local Audio bindings
    els.btnLocalAdd.addEventListener('click', () => els.localFileInput.click());
    els.localFileInput.addEventListener('change', (e) => {
      addLocalAudioFiles(e.target.files);
      els.localFileInput.value = '';
    });

    els.btnLocalPlay.addEventListener('click', () => {
      if (localState.tracks.length === 0) return;
      if (localState.currentIndex === -1) {
        playLocalTrackAt(0, true);
        return;
      }
      if (localAudio.paused) {
        localAudio.play().catch(() => {});
      } else {
        localAudio.pause();
      }
    });

    els.btnLocalPrev.addEventListener('click', () => {
      if (localState.tracks.length === 0) return;
      const prevIdx = (localState.currentIndex - 1 + localState.tracks.length) % localState.tracks.length;
      playLocalTrackAt(prevIdx, true);
    });

    els.btnLocalNext.addEventListener('click', () => {
      if (localState.tracks.length === 0) return;
      const nextIdx = (localState.currentIndex + 1) % localState.tracks.length;
      playLocalTrackAt(nextIdx, true);
    });

    els.btnLocalLoop.addEventListener('click', () => {
      const order = ['all', 'one', 'off'];
      const next = order[(order.indexOf(localState.loopMode) + 1) % order.length];
      localState.loopMode = next;
      renderLocalPlaylist();
    });

    els.localSeek.addEventListener('input', (e) => {
      if (isFinite(localAudio.duration) && localAudio.duration > 0) {
        localAudio.currentTime = (Number(e.target.value) / 1000) * localAudio.duration;
      }
    });

    els.localVol.addEventListener('input', (e) => {
      localState.volume = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      localAudio.volume = localState.volume;
    });

    els.localPlaylist.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-track]');
      if (removeBtn) {
        e.stopPropagation();
        const id = removeBtn.getAttribute('data-remove-track');
        const idx = localState.tracks.findIndex((t) => t.id === id);
        if (idx === -1) return;
        const removed = localState.tracks.splice(idx, 1)[0];
        if (removed && removed.url) URL.revokeObjectURL(removed.url);

        if (idx === localState.currentIndex) {
          localAudio.pause();
          localAudio.removeAttribute('src');
          localState.isPlaying = false;
          if (localState.tracks.length > 0) {
            playLocalTrackAt(Math.min(idx, localState.tracks.length - 1), false);
          } else {
            localState.currentIndex = -1;
          }
        } else if (idx < localState.currentIndex) {
          localState.currentIndex -= 1;
        }
        renderLocalPlaylist();
        return;
      }

      const row = e.target.closest('[data-play-track]');
      if (row) {
        playLocalTrackAt(Number(row.getAttribute('data-play-track')), true);
      }
    });

    // YouTube bindings
    els.btnYtLoad.addEventListener('click', () => loadYouTubeVideo(els.ytInput.value));
    els.ytInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') loadYouTubeVideo(els.ytInput.value);
    });

    els.btnYtPlayPause.addEventListener('click', () => {
      if (!ytState.player) return;
      if (ytState.isPlaying && typeof ytState.player.pauseVideo === 'function') {
        ytState.player.pauseVideo();
      } else if (typeof ytState.player.playVideo === 'function') {
        ytState.player.playVideo();
      }
    });

    els.btnYtClear.addEventListener('click', clearYouTubePlayer);

    // Initial sync
    switchSoundTab('ambient');
    syncAmbientSlidersUI();
    renderLocalPlaylist();
    syncYouTubeFileNotice();
    syncYouTubeButtonUI();
  }

  global.QuizSoundscape = {
    extractYouTubeVideoId,
    buildYouTubeEmbedConfig,
    createAmbientEngine,
    init: initSoundscapeWidget,
  };

  document.addEventListener('DOMContentLoaded', initSoundscapeWidget);
})(window);
