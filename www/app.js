/**
 * QuizStudio v2.0 — Main Studio Application
 * Zero-build, Zero-backend Client-side PDF / AI Vision / Self-Study / Customizable Quiz Studio
 */
(function () {
  'use strict';

  const APP_VERSION = 'v2.0';
  const PUBLIC_WEB_URL = 'https://minh01022009.github.io/QuizStudio/';
  const STORAGE_KEY_API = 'quizstudio_gemini_api_key';
  const STORAGE_FALLBACK_LIB = 'quizstudio_library_fallback_v1';
  const STORAGE_FALLBACK_UI = 'quizstudio_customize_fallback_v1';
  const PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
  const GEMINI_TIMEOUT_MS = 45000;
  const IMAGE_MAX_EDGE = 1400;
  const IMAGE_JPEG_QUALITY = 0.75;
  const SCANNED_PDF_MIN_CHARS = 30;

  const DEFAULT_FAVICON_HREF =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%23141923'/%3E%3Ccircle cx='32' cy='32' r='20' fill='none' stroke='%23E6B87D' stroke-width='2' stroke-dasharray='4 4' opacity='0.6'/%3E%3Cpath d='M32 15l4.2 12.8L49 32l-12.8 4.2L32 49l-4.2-12.8L15 32l12.8-4.2z' fill='%23E6B87D'/%3E%3C/svg%3E";

  const DEFAULT_CUSTOMIZATION = {
    appName: 'QuizStudio',
    logoDataUrl: '',
    bgImageUrl: '',
    bgBlur: 6,
    bgOpacity: 0.72,
    embedInExport: true,
  };

  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
  }

  // =========================================================================
  // APPLICATION STATE
  // =========================================================================
  const state = {
    title: 'Đề thi trắc nghiệm mới',
    durationMinutes: 45,
    sourceLabel: '',
    rawPdfText: '',
    questions: [], // { id, text, options: { A, B, C, D }, answer: ''|'A'|'B'|'C'|'D', reasoning: '' }
    editingIds: new Set(),
    editingReasoningIds: new Set(),
    activeQuestionId: null,
    paletteFilter: 'all', // 'all' | 'answered' | 'unanswered'
    isSolvingAI: false,
    isScanningVision: false,
    stagedImages: [], // { uid, name, dataUrl, base64, mimeType, width, height, compressedBytes, source }
    pendingTextQuestions: [], // Preserved from hybrid PDFs while scanned pages are processed
    dragSrcIndex: null,
    examController: null,
    activeView: 'import', // 'import' | 'studio' | 'library'
    libraryQuizzes: [],
    currentLibraryId: null,
    customization: Object.assign({}, DEFAULT_CUSTOMIZATION),
  };

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dom = {
    studioRoot: $('#studio-root'),
    sharedExamRoot: $('#shared-exam-root'),
    ambientBg: $('#ambient-bg'),
    customBgLayer: $('#custom-bg-layer'),
    customBgImage: $('#custom-bg-image'),
    customBgOverlay: $('#custom-bg-overlay'),
    appFavicon: $('#app-favicon'),

    // Floating Pill Navbar
    btnBrandHome: $('#btn-brand-home'),
    brandLogoWrap: $('#brand-logo-wrap'),
    brandNameText: $('#brand-name-text'),
    navActivePill: $('#nav-active-pill'),
    navStudioCount: $('#nav-studio-count'),
    libraryCountBadge: $('#library-count-badge'),
    btnOpenCustomize: $('#btn-open-customize'),
    btnOpenSettings: $('#btn-open-settings'),
    apiKeyStatusDot: $('#api-key-status-dot'),

    // 3 Clean Spaces
    viewImport: $('#view-import'),
    viewStudio: $('#view-studio'),
    viewLibrary: $('#view-library'),
    studioEmptyState: $('#studio-empty-state'),
    studioWorkspace: $('#studio-workspace'),
    btnEmptyGotoImport: $('#btn-empty-goto-import'),
    btnEmptyAddFirst: $('#btn-empty-add-first'),

    // Studio Sidebar & Action Bar
    examTitleInput: $('#exam-title-input'),
    examDurationInput: $('#exam-duration-input'),
    sidebarAnsweredCount: $('#sidebar-answered-count'),
    sidebarTotalCount: $('#sidebar-total-count'),
    sidebarProgressBar: $('#sidebar-progress-bar'),
    questionPalette: $('#question-palette'),
    btnAddQuestion: $('#btn-add-question'),
    btnSaveLibrary: $('#btn-save-library'),
    btnPreviewExam: $('#btn-preview-exam'),
    btnBulkAnswer: $('#btn-bulk-answer'),
    btnAiSolve: $('#btn-ai-solve'),
    btnShareLink: $('#btn-share-link'),
    btnExportHtml: $('#btn-export-html'),

    // Import Space
    pdfDropzone: $('#pdf-dropzone'),
    pdfFileInput: $('#pdf-file-input'),
    cameraFileInput: $('#camera-file-input'),
    btnPickFiles: $('#btn-pick-files'),
    btnCaptureCamera: $('#btn-capture-camera'),
    pdfProgressContainer: $('#pdf-progress-container'),
    pdfProgressLabel: $('#pdf-progress-label'),
    pdfProgressPercent: $('#pdf-progress-percent'),
    pdfProgressBar: $('#pdf-progress-bar'),
    imageStagingPanel: $('#image-staging-panel'),
    stagingCountBadge: $('#staging-count-badge'),
    stagingSizeSummary: $('#staging-size-summary'),
    imageThumbnailGrid: $('#image-thumbnail-grid'),
    btnStagingAddMore: $('#btn-staging-add-more'),
    btnStagingCameraMore: $('#btn-staging-camera-more'),
    btnStagingClear: $('#btn-staging-clear'),
    btnScanAiVision: $('#btn-scan-ai-vision'),
    visionProgressBanner: $('#vision-progress-banner'),
    visionProgressTitle: $('#vision-progress-title'),
    visionProgressSubtitle: $('#vision-progress-subtitle'),
    btnOpenPasteModal: $('#btn-open-paste-modal'),
    btnLoadSample: $('#btn-load-sample'),

    editorCountBadge: $('#editor-count-badge'),
    editorSourceBadge: $('#editor-source-badge'),
    btnToggleRawLog: $('#btn-toggle-raw-log'),
    btnClearAll: $('#btn-clear-all'),
    aiProgressBanner: $('#ai-progress-banner'),
    aiProgressTitle: $('#ai-progress-title'),
    aiProgressSubtitle: $('#ai-progress-subtitle'),
    questionsList: $('#questions-list'),

    // Library Space
    btnLibrarySaveCurrent: $('#btn-library-save-current'),
    libraryListContainer: $('#library-list-container'),

    // Modals
    modalSettings: $('#modal-settings'),
    geminiApiKeyInput: $('#gemini-api-key-input'),
    btnToggleKeyVisibility: $('#btn-toggle-key-visibility'),
    btnTestApiKey: $('#btn-test-api-key'),
    apiKeyTestResult: $('#api-key-test-result'),
    btnSaveApiKey: $('#btn-save-api-key'),
    btnDeleteApiKey: $('#btn-delete-api-key'),

    modalBulkAnswer: $('#modal-bulk-answer'),
    bulkStartIndex: $('#bulk-start-index'),
    bulkAnswerTextarea: $('#bulk-answer-textarea'),
    bulkParsedCount: $('#bulk-parsed-count'),
    bulkPreviewChips: $('#bulk-preview-chips'),
    btnApplyBulkAnswer: $('#btn-apply-bulk-answer'),

    modalPasteText: $('#modal-paste-text'),
    pasteExamTextarea: $('#paste-exam-textarea'),
    btnParsePastedText: $('#btn-parse-pasted-text'),

    modalShareLink: $('#modal-share-link'),
    shareLinkInput: $('#share-link-input'),
    btnCopyShareLink: $('#btn-copy-share-link'),
    shareLinkStats: $('#share-link-stats'),
    shareLinkOpenTab: $('#share-link-open-tab'),
    shareLinkWarning: $('#share-link-warning'),

    modalRawText: $('#modal-raw-text'),
    rawPdfTextarea: $('#raw-pdf-textarea'),
    btnReparseRawText: $('#btn-reparse-raw-text'),

    // Customize Modal (v1.2)
    modalCustomize: $('#modal-customize'),
    customAppName: $('#custom-app-name'),
    customLogoPreview: $('#custom-logo-preview'),
    customLogoInput: $('#custom-logo-input'),
    btnUploadLogo: $('#btn-upload-logo'),
    btnClearLogo: $('#btn-clear-logo'),
    customBgUrlInput: $('#custom-bg-url-input'),
    customBgFileInput: $('#custom-bg-file-input'),
    btnUploadBg: $('#btn-upload-bg'),
    btnClearBg: $('#btn-clear-bg'),
    customBgPreviewWrap: $('#custom-bg-preview-wrap'),
    customBgPreviewImg: $('#custom-bg-preview-img'),
    customBgPreviewOverlay: $('#custom-bg-preview-overlay'),
    customBgBlur: $('#custom-bg-blur'),
    customBgBlurVal: $('#custom-bg-blur-val'),
    customBgOpacity: $('#custom-bg-opacity'),
    customBgOpacityVal: $('#custom-bg-opacity-val'),
    customEmbedExport: $('#custom-embed-export'),
    btnResetCustomize: $('#btn-reset-customize'),

    toastContainer: $('#toast-container'),
  };

  // =========================================================================
  // UTILITIES
  // =========================================================================
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDisplayText(str) {
    return escapeHtml(str).replace(/\n/g, '<br>');
  }

  function renderKaTeXIn(el) {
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
    } catch (e) {
      // Ignore malformed LaTeX syntax gracefully
    }
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (e) {}
    }
  }

  function showToast(message, type = 'info', duration = 3800) {
    const colors = {
      success: 'border-[#7FB086]/45 text-[#CFE6D2]',
      error: 'border-[#D97777]/45 text-[#F4C4C4]',
      warning: 'border-[#E6B87D]/45 text-[#F6DFBC]',
      info: 'border-[#7BA3C7]/40 text-[#F2EFE9]',
    };
    const icons = {
      success: '<i data-lucide="check-circle-2" class="w-4 h-4 text-[#7FB086] shrink-0"></i>',
      error: '<i data-lucide="alert-circle" class="w-4 h-4 text-[#D97777] shrink-0"></i>',
      warning: '<i data-lucide="alert-triangle" class="w-4 h-4 text-[#E6B87D] shrink-0"></i>',
      info: '<i data-lucide="sparkles" class="w-4 h-4 text-[#7BA3C7] shrink-0"></i>',
    };

    const toast = document.createElement('div');
    toast.className = `toast-item rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2.5 ${colors[type] || colors.info}`;
    toast.innerHTML = `${icons[type] || icons.info}<span class="leading-relaxed whitespace-pre-line break-words min-w-0">${escapeHtml(message)}</span>`;
    dom.toastContainer.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove('hidden');
    refreshIcons();
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add('hidden');
  }

  function slugifyFilename(name) {
    return (
      String(name || 'de-thi-trac-nghiem')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 64) || 'de-thi-trac-nghiem'
    );
  }

  // =========================================================================
  // API KEY MANAGEMENT & URL HASH (#key=... & #quiz=...)
  // =========================================================================
  function getStoredApiKey() {
    try {
      return (localStorage.getItem(STORAGE_KEY_API) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function setStoredApiKey(key) {
    try {
      const cleaned = (key || '').trim();
      if (cleaned) {
        localStorage.setItem(STORAGE_KEY_API, cleaned);
      } else {
        localStorage.removeItem(STORAGE_KEY_API);
      }
    } catch (e) {}
    updateApiKeyStatusUI();
  }

  function updateApiKeyStatusUI() {
    const hasKey = Boolean(getStoredApiKey());
    if (dom.apiKeyStatusDot) {
      dom.apiKeyStatusDot.className = hasKey
        ? 'absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#7FB086] ring-2 ring-[#121721]'
        : 'absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E6B87D] ring-2 ring-[#121721]';
      dom.apiKeyStatusDot.title = hasKey ? 'Đã cấu hình Gemini API Key' : 'Chưa nhập Gemini API Key';
    }
  }

  function parseHashParams(rawHash) {
    const cleaned = String(rawHash || '').replace(/^#/, '');
    const params = {};
    if (!cleaned) return params;

    // Support both #key=...&quiz=... and single-param hashes containing special chars
    const keyMatch = cleaned.match(/(?:^|&)key=([^&]+)/);
    const quizMatch = cleaned.match(/(?:^|&)quiz=([^&]+)/);
    if (keyMatch) params.key = decodeURIComponent(keyMatch[1]);
    if (quizMatch) params.quiz = quizMatch[1]; // Keep raw for LZString.decompressFromEncodedURIComponent
    return params;
  }

  function handleUrlHashOnBootOrChange() {
    const params = parseHashParams(window.location.hash);

    if (params.key) {
      setStoredApiKey(params.key);
      showToast('Đã tự động nhận và lưu Gemini API Key từ đường dẫn!', 'success', 4500);

      // Remove #key=... from URL bar cleanly while keeping #quiz=... if also present
      const nextHash = params.quiz ? `#quiz=${params.quiz}` : '';
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + nextHash);
      } catch (e) {}
    }

    if (params.quiz) {
      const decoded = decompressQuizPayload(params.quiz);
      if (decoded && decoded.questions && decoded.questions.length > 0) {
        launchExamView(decoded, true);
      } else {
        showToast('Liên kết đề thi không hợp lệ hoặc bị cắt bớt dữ liệu.', 'error', 5000);
        exitExamView();
      }
    }
  }

  // =========================================================================
  // LZ-STRING SHARE LINK ENCODING / DECODING
  // =========================================================================
  function getQuizPayload() {
    return {
      title: (state.title || 'Đề thi trắc nghiệm').trim(),
      durationMinutes: Math.max(1, parseInt(state.durationMinutes, 10) || 45),
      questions: state.questions.map((q, index) => ({
        id: index + 1,
        text: q.text || '',
        options: {
          A: (q.options && q.options.A) || '',
          B: (q.options && q.options.B) || '',
          C: (q.options && q.options.C) || '',
          D: (q.options && q.options.D) || '',
        },
        answer: q.answer || '',
        reasoning: q.reasoning || '',
      })),
    };
  }

  function compressQuizPayload(quizData) {
    const compact = {
      v: 1,
      t: quizData.title,
      m: quizData.durationMinutes,
      q: quizData.questions.map((q) => [
        q.id,
        q.text,
        [q.options.A || '', q.options.B || '', q.options.C || '', q.options.D || ''],
        q.answer || '',
        q.reasoning || '',
      ]),
    };
    return window.LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  }

  function decompressQuizPayload(encoded) {
    try {
      const raw = window.LZString.decompressFromEncodedURIComponent(encoded);
      if (!raw) return null;
      const parsed = JSON.parse(raw);

      // Compact format
      if (parsed && Array.isArray(parsed.q)) {
        return {
          title: parsed.t || 'Đề thi trắc nghiệm',
          durationMinutes: parseInt(parsed.m, 10) || 45,
          questions: parsed.q.map((row, idx) => ({
            id: row[0] || idx + 1,
            text: row[1] || '',
            options: {
              A: (row[2] && row[2][0]) || '',
              B: (row[2] && row[2][1]) || '',
              C: (row[2] && row[2][2]) || '',
              D: (row[2] && row[2][3]) || '',
            },
            answer: row[3] || '',
            reasoning: row[4] || '',
          })),
        };
      }

      // Standard format fallback
      if (parsed && Array.isArray(parsed.questions)) {
        return parsed;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function nextImageUid() {
    return `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // =========================================================================
  // SMART CLIENT-SIDE IMAGE COMPRESSION (CANVAS LONGEST EDGE <= 1400px, JPEG 0.75)
  // =========================================================================
  function compressCanvasToJpeg(sourceCanvas, maxEdge = IMAGE_MAX_EDGE, quality = IMAGE_JPEG_QUALITY) {
    const srcW = sourceCanvas.width || 1;
    const srcH = sourceCanvas.height || 1;
    const longestEdge = Math.max(srcW, srcH);
    const scale = longestEdge > maxEdge ? maxEdge / longestEdge : 1;
    const outW = Math.max(1, Math.round(srcW * scale));
    const outH = Math.max(1, Math.round(srcH * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(sourceCanvas, 0, 0, outW, outH);

    const dataUrl = outCanvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1] || '';
    const compressedBytes = Math.round((base64.length * 3) / 4);

    return {
      dataUrl,
      base64,
      mimeType: 'image/jpeg',
      width: outW,
      height: outH,
      compressedBytes,
    };
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Không thể đọc ảnh "${file.name}".`));
      };
      img.src = url;
    });
  }

  async function compressImageFile(file, maxEdge = IMAGE_MAX_EDGE, quality = IMAGE_JPEG_QUALITY) {
    const img = await loadImageFromFile(file);
    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const longestEdge = Math.max(srcW, srcH);
    const scale = longestEdge > maxEdge ? maxEdge / longestEdge : 1;
    const outW = Math.max(1, Math.round(srcW * scale));
    const outH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    // Paint crisp white background so transparent PNGs remain legible in JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, 0, 0, outW, outH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1] || '';
    const compressedBytes = Math.round((base64.length * 3) / 4);

    return {
      uid: nextImageUid(),
      name: file.name || 'Ảnh đề cương',
      dataUrl,
      base64,
      mimeType: 'image/jpeg',
      width: outW,
      height: outH,
      originalSize: file.size || compressedBytes,
      compressedBytes,
      source: 'image',
    };
  }

  // =========================================================================
  // DIRECT BASE64 ENCODER FOR PDF (NO CANVAS!) & PDF.JS TEXT/SCAN DETECTION
  // =========================================================================
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error(`Không thể đọc dữ liệu file "${file.name}".`));
      reader.readAsDataURL(file);
    });
  }

  async function extractPdfWithScanDetection(file) {
    if (!window.pdfjsLib) {
      throw new Error('Thư viện PDF.js chưa tải xong. Vui lòng kiểm tra kết nối mạng.');
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    dom.pdfProgressContainer.classList.remove('hidden');
    const textPages = [];
    let scannedPagesCount = 0;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const pct = Math.round(((pageNum - 1) / totalPages) * 100);
      dom.pdfProgressLabel.innerHTML =
        `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i>` +
        `<span>Đang đọc trang ${pageNum} / ${totalPages}...</span>`;
      dom.pdfProgressPercent.textContent = `${pct}%`;
      dom.pdfProgressBar.style.width = `${Math.max(6, pct)}%`;
      refreshIcons();

      await new Promise((resolve) => requestAnimationFrame(resolve));

      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageLines = reconstructPageLines(textContent.items);
      const charCount = pageLines.replace(/\s+/g, '').length;

      if (charCount < SCANNED_PDF_MIN_CHARS) {
        scannedPagesCount++;
      } else {
        textPages.push(pageLines);
      }
    }

    dom.pdfProgressLabel.innerHTML =
      `<i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-[#7FB086]"></i>` +
      `<span>Đã đọc xong ${totalPages} / ${totalPages} trang!</span>`;
    dom.pdfProgressPercent.textContent = '100%';
    dom.pdfProgressBar.style.width = '100%';
    refreshIcons();

    return {
      text: textPages.join('\n\n'),
      scannedPagesCount,
      totalPages,
    };
  }

  /**
   * Reconstructs readable text lines from PDF.js textContent items using (X, Y) coordinates.
   * Preserves line breaks and wide horizontal gaps (e.g., inline options "A. ...   B. ...").
   */
  function reconstructPageLines(items) {
    if (!Array.isArray(items) || items.length === 0) return '';

    const normalized = [];
    for (const item of items) {
      if (!item || typeof item.str !== 'string') continue;
      const str = item.str.replace(/\u00A0/g, ' ');
      if (!str.trim() && !item.hasEOL) continue;

      const tx = item.transform || [1, 0, 0, 1, 0, 0];
      normalized.push({
        str,
        x: tx[4] || 0,
        y: tx[5] || 0,
        w: item.width || 0,
        h: Math.abs(tx[3] || tx[0] || 11),
        hasEOL: Boolean(item.hasEOL),
      });
    }

    if (normalized.length === 0) return '';

    // Group items into visual rows by Y coordinate tolerance
    const rows = [];
    for (const it of normalized) {
      const tolerance = Math.max(3, it.h * 0.38);
      let matchedRow = null;
      for (let i = rows.length - 1; i >= Math.max(0, rows.length - 6); i--) {
        if (Math.abs(rows[i].y - it.y) <= tolerance) {
          matchedRow = rows[i];
          break;
        }
      }
      if (matchedRow) {
        matchedRow.items.push(it);
      } else {
        rows.push({ y: it.y, items: [it] });
      }
    }

    // Sort rows top-to-bottom (higher Y is higher on PDF page)
    rows.sort((a, b) => b.y - a.y);

    const lines = [];
    for (const row of rows) {
      row.items.sort((a, b) => a.x - b.x);
      let line = '';
      let prevEndX = null;

      for (const it of row.items) {
        if (prevEndX !== null) {
          const gap = it.x - prevEndX;
          if (gap > Math.max(18, it.h * 1.8)) {
            line += '   '; // Wide column gap helps separate inline options A. ...   B. ...
          } else if (gap > Math.max(2, it.h * 0.18) && !line.endsWith(' ') && !it.str.startsWith(' ')) {
            line += ' ';
          }
        }
        line += it.str;
        prevEndX = it.x + it.w;
      }

      const trimmed = line.replace(/[ \t]{4,}/g, '   ').trim();
      if (trimmed) lines.push(trimmed);
    }

    return lines.join('\n');
  }

  // =========================================================================
  // SMART VIETNAMESE EXAM REGEX PARSER
  // =========================================================================
  function parseAnswerKeyBlock(blockText) {
    const map = {};
    if (!blockText || !blockText.trim()) return map;

    // 1. Standard inline/list patterns: "1.A", "1. A", "1: A", "1 - A", "Câu 1: A", "1) A", "1A"
    // Use horizontal whitespace [ \t] so a number at end of a tabular row doesn't pair across newlines
    const pairRegex = /(?:^|[\s|,;(\[])(?:Câu[ \t]*)?(\d{1,3})[ \t]*(?:[.):\-–/][ \t]*|[ \t]+)([A-D])(?=$|[\s|,;.)\]])/gi;
    let m;
    while ((m = pairRegex.exec(blockText)) !== null) {
      const qNum = parseInt(m[1], 10);
      if (qNum >= 1 && qNum <= 300) {
        map[qNum] = m[2].toUpperCase();
      }
    }

    // Compact attached form: "1A 2B 3C 4D"
    const compactRegex = /(?:^|[\s|,;])(\d{1,3})([A-D])(?=$|[\s|,;.])/g;
    while ((m = compactRegex.exec(blockText)) !== null) {
      const qNum = parseInt(m[1], 10);
      if (qNum >= 1 && qNum <= 300 && !map[qNum]) {
        map[qNum] = m[2].toUpperCase();
      }
    }

    // 2. Tabular answer key rows:
    //    Line 1: 1  2  3  4  5  6  7  8  9  10
    //    Line 2: A  C  D  B  A  B  C  D  A  B
    const lines = blockText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (let i = 0; i < lines.length - 1; i++) {
      const numTokens = lines[i].replace(/^(?:Câu|STT)\s*[:.]?\s*/i, '').split(/[\s|,;\t]+/).filter(Boolean);
      const ansTokens = lines[i + 1].replace(/^(?:Đáp\s*án|Chọn)\s*[:.]?\s*/i, '').split(/[\s|,;\t]+/).filter(Boolean);

      if (
        numTokens.length >= 3 &&
        numTokens.length === ansTokens.length &&
        numTokens.every((t) => /^\d{1,3}$/.test(t)) &&
        ansTokens.every((t) => /^[A-D]$/i.test(t))
      ) {
        for (let k = 0; k < numTokens.length; k++) {
          const qNum = parseInt(numTokens[k], 10);
          map[qNum] = ansTokens[k].toUpperCase();
        }
        i++; // Skip consumed answer row
      }
    }

    return map;
  }

  function extractTrailingAnswerKey(fullText) {
    let bodyText = fullText;
    let answerMap = {};

    // Strategy 1: Explicit Answer Key heading in the text (search from the last occurrence)
    const headingRegex = /(?:^|\n)\s*(?:[-–—=*_]+\s*)?(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN(?:\s+(?:THAM\s+KHẢO|CHI\s+TIẾT|CHÍNH\s+THỨC|TRẮC\s+NGHIỆM|ĐỀ\s+THI|MÃ\s+ĐỀ[^\n]*))?)\s*(?:[-–—=*_:]*)?\s*(?:\n|$)/gi;
    let lastHeadingMatch = null;
    let hm;
    while ((hm = headingRegex.exec(fullText)) !== null) {
      // Only treat as answer section if it appears after some content (not title at very top)
      if (hm.index > Math.min(80, fullText.length * 0.1)) {
        lastHeadingMatch = hm;
      }
    }

    if (lastHeadingMatch) {
      const candidateBlock = fullText.slice(lastHeadingMatch.index);
      const parsed = parseAnswerKeyBlock(candidateBlock);
      if (Object.keys(parsed).length >= 1) {
        answerMap = parsed;
        bodyText = fullText.slice(0, lastHeadingMatch.index).trim();
        return { bodyText, answerMap };
      }
    }

    // Strategy 2: Implicit compact trailing block (e.g., "1.A 2.B 3.C 4.D ..." at the very end)
    const lines = fullText.split('\n');
    let trailingStart = lines.length;
    for (let i = lines.length - 1; i >= Math.max(0, lines.length - 30); i--) {
      const line = lines[i].trim();
      if (!line) continue;
      const isKeyLine =
        /^(?:(?:\d{1,3}[ \t]*[.):\-–]?[ \t]*[A-D])[\s|,;]*){2,}$/i.test(line) ||
        /^(?:\d{1,3}[ \t|,;]+){2,}\d{1,3}$/.test(line) ||
        /^(?:[A-D][ \t|,;]+){2,}[A-D]$/i.test(line);

      if (isKeyLine) {
        trailingStart = i;
      } else {
        break;
      }
    }

    if (trailingStart < lines.length) {
      const candidateBlock = lines.slice(trailingStart).join('\n');
      const parsed = parseAnswerKeyBlock(candidateBlock);
      if (Object.keys(parsed).length >= 3) {
        answerMap = parsed;
        bodyText = lines.slice(0, trailingStart).join('\n').trim();
      }
    }

    return { bodyText, answerMap };
  }

  function cleanNoiseLines(text) {
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Remove common Vietnamese PDF footer/header artifacts
      .replace(/^\s*Trang\s+\d+\s*(?:\/\s*\d+)?\s*(?:[-–|].*)?$/gim, '')
      .replace(/^\s*-+\s*HẾT\s*-+\s*$/gim, '')
      .replace(/^\s*HẾT\s*$/gim, '')
      .replace(/^\s*Mã\s+đề(?:\s+thi)?\s*[:.]?\s*\d+\s*$/gim, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /**
   * Finds ordered option markers A, B, C, D within a question block.
   * Prefers clean line-start or wide-gap markers and chooses the latest valid A before B < C < D
   * so mentions like "điểm A." inside the question stem don't cause false splits.
   */
  function splitStemAndOptions(block) {
    const cleaned = block.trim();

    function findOrderedABCD(regex) {
      const hits = [];
      let m;
      while ((m = regex.exec(cleaned)) !== null) {
        const prefixLen = m[0].length - m[1].length - m[2].length;
        const markerStart = m.index + prefixLen;
        const contentStart = m.index + m[0].length;
        hits.push({
          letter: m[1].toUpperCase(),
          markerStart,
          contentStart,
        });
      }

      const byLetter = { A: [], B: [], C: [], D: [] };
      for (const h of hits) {
        if (byLetter[h.letter]) byLetter[h.letter].push(h);
      }

      // Try finding complete A < B < C < D (picking the latest A that still allows valid B < C < D)
      for (let ai = byLetter.A.length - 1; ai >= 0; ai--) {
        const a = byLetter.A[ai];
        const b = byLetter.B.find((x) => x.markerStart > a.contentStart);
        if (!b) continue;
        const c = byLetter.C.find((x) => x.markerStart > b.contentStart);
        if (!c) continue;
        const d = byLetter.D.find((x) => x.markerStart > c.contentStart);
        if (d) return [a, b, c, d];
      }

      // Partial fallback (e.g., if D was cut off or missing)
      const seq = [];
      let cursor = -1;
      for (const letter of ['A', 'B', 'C', 'D']) {
        const next = byLetter[letter].find((x) => x.markerStart > cursor);
        if (next) {
          seq.push(next);
          cursor = next.contentStart;
        }
      }
      return seq.length >= 2 ? seq : null;
    }

    // Pass 1: Strict boundary (start, newline, tab, or >=2 spaces)
    let markers = findOrderedABCD(/(?:^|\n|\t| {2,})([A-D])(\s*[.):]\s+)/g);

    // Pass 2: Relaxed whitespace boundary (handles single-space inline options)
    if (!markers || markers.length < 4) {
      const relaxed = findOrderedABCD(/(?:^|\s)([A-D])(\s*[.):]\s+)/g);
      if (relaxed && (!markers || relaxed.length > markers.length)) {
        markers = relaxed;
      }
    }

    // Pass 3: Even more relaxed (no space after dot, e.g. "A.12  B.24")
    if (!markers || markers.length < 4) {
      const tight = findOrderedABCD(/(?:^|\n|\t| {2,})([A-D])(\s*[.)]\s*)/g);
      if (tight && (!markers || tight.length > markers.length)) {
        markers = tight;
      }
    }

    if (!markers || markers.length === 0) {
      return {
        text: cleaned,
        options: { A: '', B: '', C: '', D: '' },
      };
    }

    const stem = cleaned.slice(0, markers[0].markerStart).trim();
    const options = { A: '', B: '', C: '', D: '' };

    for (let i = 0; i < markers.length; i++) {
      const cur = markers[i];
      const nextStart = i + 1 < markers.length ? markers[i + 1].markerStart : cleaned.length;
      options[cur.letter] = cleaned
        .slice(cur.contentStart, nextStart)
        .replace(/\s*\n\s*/g, ' ')
        .trim();
    }

    return { text: stem, options };
  }

  function parseVietnameseExam(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const { bodyText, answerMap } = extractTrailingAnswerKey(normalized);
    const cleanBody = cleanNoiseLines(bodyText);

    // Match Vietnamese question headers: "Câu 1:", "Câu 1.", "Câu 1)", "Bài 1:", "Câu hỏi 1:"
    let headerRegex = /(?:^|\n)\s*(?:\[\s*)?(?:Câu|Bài)(?:\s+hỏi)?\s+(\d{1,3})\s*(?:\]\s*)?[:.)\-–]\s*/gi;
    let matches = [];
    let m;
    while ((m = headerRegex.exec(cleanBody)) !== null) {
      matches.push({
        num: parseInt(m[1], 10),
        start: m.index,
        contentStart: m.index + m[0].length,
      });
    }

    // Relaxed fallback if header has only space after number ("Câu 1 Cho hàm số...")
    if (matches.length === 0) {
      headerRegex = /(?:^|\n)\s*(?:Câu|Bài)\s+(\d{1,3})\s+(?=\S)/gi;
      while ((m = headerRegex.exec(cleanBody)) !== null) {
        matches.push({
          num: parseInt(m[1], 10),
          start: m.index,
          contentStart: m.index + m[0].length,
        });
      }
    }

    const questions = [];
    let matchedAnswersCount = 0;

    for (let i = 0; i < matches.length; i++) {
      const cur = matches[i];
      const end = i + 1 < matches.length ? matches[i + 1].start : cleanBody.length;
      const block = cleanBody.slice(cur.contentStart, end).trim();
      if (!block) continue;

      const parsed = splitStemAndOptions(block);
      const ans = answerMap[cur.num] || answerMap[questions.length + 1] || '';
      if (ans) matchedAnswersCount++;

      questions.push({
        id: questions.length + 1,
        text: parsed.text,
        options: parsed.options,
        answer: ans,
        reasoning: '',
      });
    }

    return {
      questions,
      matchedAnswersCount,
      extractedAnswerKeysCount: Object.keys(answerMap).length,
    };
  }

  // Expose parser & v2.0 vision helpers for verification/debugging
  window.__QuizStudioParser = {
    parseVietnameseExam,
    parseAnswerKeyBlock,
    splitStemAndOptions,
    compressCanvasToJpeg,
    buildVisionExtractAndSolvePayload: (items) => buildVisionExtractAndSolvePayload(items),
    buildBatchSolvePayload: (promptText) => buildBatchSolvePayload(promptText),
    extractGeminiCandidateText: (data, modelName, httpStatus) => extractGeminiCandidateText(data, modelName, httpStatus),
    extractAndParseJSON: (rawText) => extractAndParseJSON(rawText),
    GEMINI_MODELS,
    SCANNED_PDF_MIN_CHARS,
  };

  // =========================================================================
  // 3-SPACE FLOATING PILL NAVIGATION (IMPORT / STUDIO / LIBRARY)
  // =========================================================================
  function updateNavPillPosition() {
    const pill = dom.navActivePill;
    if (!pill) return;
    const activeBtn = document.querySelector(`.nav-tab-btn[data-nav-view="${state.activeView}"]`);
    if (!activeBtn) return;
    const left = activeBtn.offsetLeft || 0;
    const width = activeBtn.offsetWidth || 0;
    if (width > 0) {
      pill.style.width = `${width}px`;
      pill.style.transform = `translateX(${left}px)`;
      pill.style.opacity = '1';
    }
  }

  function switchView(viewName, scrollTop = false) {
    const valid = ['import', 'studio', 'library'].includes(viewName) ? viewName : 'import';
    state.activeView = valid;

    if (dom.viewImport) dom.viewImport.classList.toggle('hidden', valid !== 'import');
    if (dom.viewStudio) dom.viewStudio.classList.toggle('hidden', valid !== 'studio');
    if (dom.viewLibrary) dom.viewLibrary.classList.toggle('hidden', valid !== 'library');

    $$('.nav-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav-view') === valid);
    });

    requestAnimationFrame(updateNavPillPosition);

    if (valid === 'library') {
      loadLibraryFromDB();
    } else if (valid === 'studio') {
      updateWorkspaceMode();
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // =========================================================================
  // STUDIO RENDERING
  // =========================================================================
  function updateWorkspaceMode() {
    const hasQuestions = state.questions.length > 0;

    if (dom.studioEmptyState) dom.studioEmptyState.classList.toggle('hidden', hasQuestions);
    if (dom.studioWorkspace) dom.studioWorkspace.classList.toggle('hidden', !hasQuestions);

    if (dom.navStudioCount) {
      dom.navStudioCount.textContent = String(state.questions.length);
      dom.navStudioCount.classList.toggle('hidden', !hasQuestions);
    }

    if (dom.btnBulkAnswer) dom.btnBulkAnswer.disabled = !hasQuestions;
    if (dom.btnAiSolve) dom.btnAiSolve.disabled = !hasQuestions || state.isSolvingAI;
    if (dom.btnShareLink) dom.btnShareLink.disabled = !hasQuestions;
    if (dom.btnExportHtml) dom.btnExportHtml.disabled = !hasQuestions;
    if (dom.btnPreviewExam) dom.btnPreviewExam.disabled = !hasQuestions;
    if (dom.btnSaveLibrary) dom.btnSaveLibrary.disabled = !hasQuestions;
    if (dom.btnLibrarySaveCurrent) dom.btnLibrarySaveCurrent.classList.toggle('hidden', !hasQuestions);

    if (dom.btnToggleRawLog) dom.btnToggleRawLog.classList.toggle('hidden', !state.rawPdfText);
    if (dom.editorSourceBadge) {
      if (state.sourceLabel) {
        dom.editorSourceBadge.textContent = `• ${state.sourceLabel}`;
        dom.editorSourceBadge.classList.remove('hidden');
      } else {
        dom.editorSourceBadge.classList.add('hidden');
      }
    }

    requestAnimationFrame(updateNavPillPosition);
  }

  function updateStatsAndPalette() {
    const total = state.questions.length;
    const answered = state.questions.filter((q) => Boolean(q.answer)).length;
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;

    if (dom.sidebarAnsweredCount) dom.sidebarAnsweredCount.textContent = String(answered);
    if (dom.sidebarTotalCount) dom.sidebarTotalCount.textContent = `${total} câu`;
    if (dom.sidebarProgressBar) dom.sidebarProgressBar.style.width = `${pct}%`;
    if (dom.editorCountBadge) dom.editorCountBadge.textContent = `${total} câu hỏi`;

    // Render Palette Grid
    let html = '';
    for (let i = 0; i < state.questions.length; i++) {
      const q = state.questions[i];
      const hasAns = Boolean(q.answer);
      if (state.paletteFilter === 'answered' && !hasAns) continue;
      if (state.paletteFilter === 'unanswered' && hasAns) continue;

      const classes = ['palette-item'];
      if (hasAns) classes.push('answered');
      if (state.activeQuestionId === q.id) classes.push('active');

      html +=
        `<button type="button" class="${classes.join(' ')}" data-palette-id="${q.id}" title="Câu ${i + 1}${hasAns ? ' — Đáp án ' + q.answer : ' — Chưa có đáp án'}">` +
        `${i + 1}` +
        (q.reasoning ? '<span class="palette-ai-dot" title="Có lời giải"></span>' : '') +
        `</button>`;
    }

    if (!html && total > 0) {
      html = `<div class="col-span-full py-6 text-center text-[11px] text-[#6C7485]">Không có câu hỏi khớp bộ lọc.</div>`;
    }
    if (dom.questionPalette) dom.questionPalette.innerHTML = html;
  }

  function buildQuestionCardHTML(q, index) {
    const isEditing = state.editingIds.has(q.id);
    const isEditingReasoning = state.editingReasoningIds.has(q.id);
    const letters = ['A', 'B', 'C', 'D'];
    const hasAns = Boolean(q.answer);

    const statusBadge = hasAns
      ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#7FB086]/15 border border-[#7FB086]/40 text-[#9FD0A6]">Đáp án ${q.answer}</span>`
      : `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#E6B87D]/12 border border-[#E6B87D]/30 text-[#E6B87D]">Chưa có đáp án</span>`;

    let bodyHtml = '';

    if (isEditing) {
      const optionsInputs = letters
        .map((letter) => {
          const isCorrect = q.answer === letter;
          const val = (q.options && q.options[letter]) || '';
          return `
            <div class="studio-option ${isCorrect ? 'is-correct' : ''} p-3 flex items-start gap-2.5">
              <button type="button" class="option-letter-btn mt-0.5" data-set-answer="${q.id}" data-letter="${letter}" title="Chọn ${letter} là đáp án đúng">
                ${letter}
              </button>
              <div class="flex-1 min-w-0 space-y-1.5">
                <input type="text" class="studio-input w-full text-sm px-3 py-1.5 rounded-xl"
                  data-edit-opt="${q.id}" data-letter="${letter}"
                  value="${escapeHtml(val)}" placeholder="Nhập nội dung đáp án ${letter}..." />
                <div class="katex-live-preview text-xs text-[#98A0B0] px-1 ${val.includes('$') || val.includes('\\(') ? '' : 'hidden'}" data-preview-opt="${q.id}-${letter}">
                  ${formatDisplayText(val)}
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      bodyHtml = `
        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-[11px] font-medium text-[#98A0B0]">Nội dung câu hỏi (hỗ trợ LaTeX $...$ và $$...$$)</label>
            <textarea rows="3" class="studio-input w-full text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl resize-y"
              data-edit-stem="${q.id}" placeholder="Nhập nội dung câu hỏi...">${escapeHtml(q.text)}</textarea>
            <div class="rounded-2xl bg-[#0D1117]/50 border border-[#FFF8E7]/10 px-3.5 py-2.5 text-xs text-[#F2EFE9] katex-live-preview ${q.text && (q.text.includes('$') || q.text.includes('\\(')) ? '' : 'hidden'}" data-preview-stem="${q.id}">
              ${formatDisplayText(q.text)}
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${optionsInputs}
          </div>

          <div class="space-y-1.5 pt-1">
            <label class="text-[11px] font-medium text-[#E6B87D] flex items-center gap-1.5">
              <i data-lucide="sparkles" class="w-3 h-3"></i>
              <span>Lời giải chi tiết (hiển thị khi ôn tập)</span>
            </label>
            <textarea rows="2" class="studio-input w-full text-xs leading-relaxed px-3.5 py-2.5 rounded-2xl resize-y"
              data-edit-reasoning="${q.id}" placeholder="Nhập hoặc để AI tự sinh lời giải...">${escapeHtml(q.reasoning || '')}</textarea>
          </div>
        </div>
      `;
    } else {
      const optionsCards = letters
        .map((letter) => {
          const isCorrect = q.answer === letter;
          const val = (q.options && q.options[letter]) || '';
          return `
            <div class="studio-option ${isCorrect ? 'is-correct' : ''} p-3.5 flex items-start gap-3 cursor-pointer"
              data-set-answer="${q.id}" data-letter="${letter}" title="Click để chọn đáp án ${letter} là đáp án đúng">
              <span class="option-letter-btn">${letter}</span>
              <div class="flex-1 min-w-0 text-sm leading-relaxed text-[#F2EFE9] pt-0.5 studio-math-node">
                ${val ? formatDisplayText(val) : '<span class="text-[#6C7485] italic">Chưa có nội dung (bấm Sửa để thêm)</span>'}
              </div>
              ${isCorrect ? '<i data-lucide="check-circle-2" class="w-4 h-4 text-[#7FB086] shrink-0 mt-1"></i>' : ''}
            </div>
          `;
        })
        .join('');

      let reasoningSection = '';
      if (q.reasoning && q.reasoning.trim()) {
        if (isEditingReasoning) {
          reasoningSection = `
            <div class="cozy-accordion p-4 mt-4 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-[#E6B87D] inline-flex items-center gap-1.5">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                  <span>Chỉnh sửa lời giải</span>
                </span>
                <button type="button" class="btn-gold px-3 py-1 rounded-full text-[11px]" data-done-reasoning="${q.id}">
                  Xong
                </button>
              </div>
              <textarea rows="3" class="studio-input w-full text-xs leading-relaxed px-3.5 py-2.5 rounded-xl resize-y"
                data-edit-reasoning="${q.id}">${escapeHtml(q.reasoning)}</textarea>
            </div>
          `;
        } else {
          reasoningSection = `
            <div class="cozy-accordion mt-4" data-studio-accordion="${q.id}">
              <button type="button" class="cozy-accordion-trigger text-xs font-medium text-[#F2EFE9]" data-toggle-studio-acc="${q.id}">
                <span class="inline-flex items-center gap-2 min-w-0">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#E6B87D] shrink-0"></i>
                  <span class="font-semibold text-[#E6B87D]">Suy luận &amp; Lời giải</span>
                  ${hasAns ? `<span class="px-2 py-0.5 rounded-full bg-[#E6B87D]/15 text-[#E6B87D] font-mono text-[10px]">Chốt ${q.answer}</span>` : ''}
                </span>
                <span class="inline-flex items-center gap-1.5 shrink-0 text-[#98A0B0]">
                  <span class="text-[11px] hidden sm:inline">Xem lời giải</span>
                  <i data-lucide="chevron-down" class="chevron-icon w-4 h-4"></i>
                </span>
              </button>
              <div class="cozy-accordion-body">
                <div class="cozy-accordion-inner">
                  <div class="px-4 pb-4 pt-2 border-t border-[#E6B87D]/20 space-y-3">
                    <div class="text-xs sm:text-[13px] leading-relaxed text-[#D8D4CC] studio-math-node">
                      ${formatDisplayText(q.reasoning)}
                    </div>
                    <div class="flex justify-end">
                      <button type="button" class="btn-ghost px-3 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1"
                        data-toggle-edit-reasoning="${q.id}">
                        <i data-lucide="pencil" class="w-3 h-3"></i>
                        <span>Sửa lời giải</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        }
      }

      bodyHtml = `
        <div class="text-[15px] leading-relaxed text-[#F2EFE9] font-medium mb-4 studio-math-node cursor-text"
          data-dblclick-edit="${q.id}" title="Nhấp đúp để chỉnh sửa nhanh">
          ${q.text ? formatDisplayText(q.text) : '<span class="text-[#6C7485] italic">Câu hỏi trống — bấm nút Sửa để nhập nội dung</span>'}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${optionsCards}
        </div>

        ${reasoningSection}
      `;
    }

    return `
      <article id="studio-q-${q.id}" data-q-card="${q.id}" style="--stagger-idx:${index}" class="question-card ${state.activeQuestionId === q.id ? 'card-focused' : ''} p-6">
        <div class="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#FFF8E7]/10">
          <div class="flex items-center gap-2.5 flex-wrap">
            <span class="px-3 py-1 rounded-full bg-[#E6B87D]/15 border border-[#E6B87D]/30 text-[#E6B87D] text-xs font-mono font-semibold">
              Câu ${index + 1}
            </span>
            ${statusBadge}
          </div>

          <div class="flex items-center gap-1.5">
            <button type="button" class="${isEditing ? 'btn-gold' : 'btn-ghost'} px-3 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1"
              data-toggle-edit="${q.id}">
              <i data-lucide="${isEditing ? 'check' : 'pencil'}" class="w-3 h-3"></i>
              <span>${isEditing ? 'Xong' : 'Sửa'}</span>
            </button>
            <button type="button" class="btn-icon w-7 h-7 rounded-full flex items-center justify-center hover:text-[#D97777]"
              data-delete-q="${q.id}" title="Xóa câu hỏi này">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
        ${bodyHtml}
      </article>
    `;
  }

  function renderAllQuestions() {
    updateWorkspaceMode();
    updateStatsAndPalette();

    if (state.questions.length === 0) {
      dom.questionsList.innerHTML = '';
      return;
    }

    dom.questionsList.innerHTML = state.questions
      .map((q, idx) => buildQuestionCardHTML(q, idx))
      .join('');

    renderKaTeXIn(dom.questionsList);
    refreshIcons();
  }

  function rerenderSingleCard(qId) {
    const idx = state.questions.findIndex((q) => q.id === qId);
    if (idx === -1) return;
    const oldEl = document.getElementById(`studio-q-${qId}`);
    if (!oldEl) {
      renderAllQuestions();
      return;
    }
    const wrapper = document.createElement('div');
    wrapper.innerHTML = buildQuestionCardHTML(state.questions[idx], idx).trim();
    const newEl = wrapper.firstElementChild;
    oldEl.replaceWith(newEl);
    renderKaTeXIn(newEl);
    refreshIcons();
    updateStatsAndPalette();
  }

  function reindexQuestions() {
    state.questions.forEach((q, idx) => {
      q.id = idx + 1;
    });
  }

  // =========================================================================
  // IMAGE STAGING QUEUE & DRAG-AND-DROP THUMBNAIL REORDER (v1.1)
  // =========================================================================
  function renderStagedImages() {
    const count = state.stagedImages.length;
    dom.imageStagingPanel.classList.toggle('hidden', count === 0);
    dom.btnScanAiVision.disabled = count === 0 || state.isScanningVision;

    if (count === 0) {
      dom.imageThumbnailGrid.innerHTML = '';
      return;
    }

    const totalBytes = state.stagedImages.reduce((acc, item) => acc + (item.compressedBytes || 0), 0);
    dom.stagingCountBadge.textContent = `${count} trang`;
    dom.stagingSizeSummary.textContent = `Tổng dung lượng nén: ~${formatBytes(totalBytes)} • Kéo thả ảnh để đổi thứ tự trang.`;

    dom.imageThumbnailGrid.innerHTML = state.stagedImages
      .map((img, idx) => {
        const isDirectPdf = img.mimeType === 'application/pdf';
        const badgeType = isDirectPdf
          ? `<span class="px-2 py-0.5 rounded-full bg-[#E6B87D]/15 border border-[#E6B87D]/35 text-[#E6B87D] text-[10px] font-medium">PDF (${formatBytes(img.compressedBytes)})</span>`
          : `<span class="text-[10px] font-mono text-[#98A0B0]">${formatBytes(img.compressedBytes)}</span>`;

        const previewMarkup = isDirectPdf
          ? `<div class="flex flex-col items-center justify-center gap-2 p-4 text-center">
               <div class="w-12 h-12 rounded-2xl bg-[#E6B87D]/15 border border-[#E6B87D]/30 flex items-center justify-center text-[#E6B87D]">
                 <i data-lucide="file-text" class="w-6 h-6"></i>
               </div>
               <span class="text-[11px] font-mono text-[#E6B87D]">PDF gửi trực tiếp</span>
               ${img.totalPages ? `<span class="text-[10px] text-[#98A0B0]">${img.totalPages} trang</span>` : ''}
             </div>`
          : `<img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" loading="lazy" />`;

        return `
          <div class="thumb-card group" draggable="true" data-thumb-index="${idx}" data-thumb-uid="${img.uid}">
            <div class="thumb-img-wrap relative">
              ${previewMarkup}
              <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#0D1117]/80 backdrop-blur-md border border-[#FFF8E7]/15 text-[10px] font-mono font-semibold text-[#F2EFE9]">
                ${isDirectPdf ? 'PDF' : 'Trang ' + (idx + 1)}
              </span>
              <button type="button" data-remove-thumb="${img.uid}"
                class="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0D1117]/80 hover:bg-[#D97777] border border-[#FFF8E7]/15 text-[#F2EFE9] flex items-center justify-center transition-colors"
                title="Xóa trang này">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
              </button>
              <div class="absolute bottom-2 right-2 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button type="button" data-move-thumb="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}
                  class="w-6 h-6 rounded-full bg-[#0D1117]/80 hover:bg-[#E6B87D] hover:text-[#16130E] border border-[#FFF8E7]/15 text-[#F2EFE9] flex items-center justify-center disabled:opacity-30"
                  title="Chuyển lên trước">
                  <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" data-move-thumb="${idx}" data-dir="1" ${idx === count - 1 ? 'disabled' : ''}
                  class="w-6 h-6 rounded-full bg-[#0D1117]/80 hover:bg-[#E6B87D] hover:text-[#16130E] border border-[#FFF8E7]/15 text-[#F2EFE9] flex items-center justify-center disabled:opacity-30"
                  title="Chuyển ra sau">
                  <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
            <div class="px-3 py-2 flex items-center justify-between gap-2 border-t border-[#FFF8E7]/10">
              <span class="text-[11px] text-[#F2EFE9] truncate" title="${escapeHtml(img.name)}">${escapeHtml(img.name)}</span>
              ${badgeType}
            </div>
          </div>
        `;
      })
      .join('');

    refreshIcons();
  }

  function moveStagedImage(fromIndex, toIndex) {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= state.stagedImages.length ||
      toIndex >= state.stagedImages.length
    ) {
      return;
    }
    const [moved] = state.stagedImages.splice(fromIndex, 1);
    state.stagedImages.splice(toIndex, 0, moved);
    renderStagedImages();
  }

  function removeStagedImage(uid) {
    state.stagedImages = state.stagedImages.filter((item) => item.uid !== uid);
    renderStagedImages();
  }

  function clearStagedImages() {
    state.stagedImages = [];
    state.pendingTextQuestions = [];
    renderStagedImages();
  }

  async function addImageFilesToQueue(imageFiles) {
    if (!imageFiles || imageFiles.length === 0) return;

    switchView('import');
    dom.pdfDropzone.classList.add('is-scanning');
    dom.pdfProgressContainer.classList.remove('hidden');

    const total = imageFiles.length;
    let added = 0;

    for (let i = 0; i < total; i++) {
      const file = imageFiles[i];
      const pct = Math.round(((i + 1) / total) * 100);
      dom.pdfProgressLabel.innerHTML =
        `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i>` +
        `<span>Đang nén ảnh ${i + 1} / ${total} (≤${IMAGE_MAX_EDGE}px JPEG)...</span>`;
      dom.pdfProgressPercent.textContent = `${pct}%`;
      dom.pdfProgressBar.style.width = `${Math.max(10, pct)}%`;
      refreshIcons();

      await new Promise((resolve) => requestAnimationFrame(resolve));

      try {
        const compressed = await compressImageFile(file);
        state.stagedImages.push(compressed);
        added++;
      } catch (err) {
        console.error('Image compression failed:', err);
        showToast(err.message || `Không thể xử lý ảnh ${file.name}`, 'warning');
      }
    }

    dom.pdfDropzone.classList.remove('is-scanning');
    dom.pdfProgressContainer.classList.add('hidden');
    renderStagedImages();

    if (added > 0) {
      const totalKB = formatBytes(state.stagedImages.reduce((s, x) => s + x.compressedBytes, 0));
      showToast(
        `Đã thêm & nén ${added} ảnh (hàng đợi: ${state.stagedImages.length} trang, ~${totalKB}). Kiểm tra thứ tự rồi bấm "Quét & Giải bằng AI".`,
        'success',
        4800
      );
      dom.imageStagingPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // =========================================================================
  // GEMINI SHARED RESPONSE EXTRACTOR & FAULT-TOLERANT JSON PARSER
  // =========================================================================
  function snippet200(value) {
    const str = typeof value === 'string' ? value : JSON.stringify(value || '');
    return str.replace(/\s+/g, ' ').trim().slice(0, 200);
  }

  /**
   * Extracts the final answer text from Gemini `candidates[0].content.parts`,
   * safely skipping Thinking parts (`part.thought === true`) for models like
   * `gemini-4-hydrogen` and reporting exact diagnostics when missing or non-STOP.
   */
  function extractGeminiCandidateText(data, modelName, httpStatus) {
    const statusLabel = httpStatus ? `HTTP ${httpStatus}` : 'HTTP ?';

    if (!data || !Array.isArray(data.candidates) || data.candidates.length === 0) {
      const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
      const errMsg = data && data.error && data.error.message;
      const detail = [
        `${modelName} (${statusLabel})`,
        errMsg ? `error: ${errMsg}` : null,
        blockReason ? `blockReason: ${blockReason}` : 'Không có candidates',
        `raw: ${snippet200(data)}`,
      ]
        .filter(Boolean)
        .join(' | ');
      console.error('[QuizStudio Gemini Empty Candidates]', { modelName, httpStatus, data });
      throw new Error(detail);
    }

    const candidate = data.candidates[0];
    const finishReason = candidate.finishReason || 'UNKNOWN';
    const parts = (candidate.content && Array.isArray(candidate.content.parts)) ? candidate.content.parts : [];

    // 1. Filter out Thinking parts (part.thought === true) and keep non-empty text parts
    const answerParts = parts.filter(
      (p) => p && p.thought !== true && typeof p.text === 'string' && p.text.trim().length > 0
    );

    let extractedText = '';
    if (answerParts.length === 1) {
      extractedText = answerParts[0].text;
    } else if (answerParts.length > 1) {
      // Prefer the last non-thought part that contains JSON delimiters, otherwise join all non-thought parts
      let lastJsonPart = null;
      for (let i = answerParts.length - 1; i >= 0; i--) {
        if (/[\[{]/.test(answerParts[i].text)) {
          lastJsonPart = answerParts[i].text;
          break;
        }
      }
      extractedText = lastJsonPart || answerParts.map((p) => p.text).join('\n');
    } else {
      // Fallback: if all parts had unexpected flags, pick the last part containing text with JSON markers
      for (let i = parts.length - 1; i >= 0; i--) {
        if (parts[i] && typeof parts[i].text === 'string' && parts[i].text.trim().length > 0) {
          extractedText = parts[i].text;
          break;
        }
      }
    }

    if (finishReason !== 'STOP' && finishReason !== 'UNKNOWN') {
      const detail = `${modelName} (${statusLabel}) | finishReason: ${finishReason} | raw: ${snippet200(extractedText || data)}`;
      console.error('[QuizStudio Gemini Abnormal finishReason]', {
        modelName,
        httpStatus,
        finishReason,
        partsCount: parts.length,
        rawPreview: snippet200(extractedText || data),
        data,
      });
      throw new Error(detail);
    }

    if (!extractedText || !extractedText.trim()) {
      const detail = `${modelName} (${statusLabel}) | finishReason: ${finishReason} | Không có text JSON trong parts | raw: ${snippet200(data)}`;
      console.error('[QuizStudio Gemini No Text Part]', { modelName, httpStatus, finishReason, parts, data });
      throw new Error(detail);
    }

    return { text: extractedText, finishReason };
  }

  /**
   * Fault-tolerant JSON extractor:
   * - Strips markdown code fences (```json ... ```)
   * - Extracts outermost [...] or {...} block if extra prose surrounds JSON
   * - Repairs unescaped LaTeX backslashes as a final fallback before throwing
   */
  function extractAndParseJSON(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error('Phản hồi JSON rỗng.');
    }

    let cleaned = rawText.replace(/^\uFEFF/, '').trim();

    // Strip fenced markdown block if present (even with surrounding text)
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1].trim();
    } else {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    }

    const candidatesToTry = [cleaned];

    // Slice outermost [...] and {...}
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    const hasArrayBounds = firstBracket !== -1 && lastBracket > firstBracket;
    const hasObjectBounds = firstBrace !== -1 && lastBrace > firstBrace;

    if (hasArrayBounds && (!hasObjectBounds || firstBracket < firstBrace)) {
      candidatesToTry.push(cleaned.slice(firstBracket, lastBracket + 1));
      if (hasObjectBounds) candidatesToTry.push(cleaned.slice(firstBrace, lastBrace + 1));
    } else if (hasObjectBounds) {
      candidatesToTry.push(cleaned.slice(firstBrace, lastBrace + 1));
      if (hasArrayBounds) candidatesToTry.push(cleaned.slice(firstBracket, lastBracket + 1));
    }

    let lastErr = null;
    for (const candidate of candidatesToTry) {
      try {
        return JSON.parse(candidate);
      } catch (e) {
        lastErr = e;
      }
      // Fallback: repair invalid single backslashes from unescaped LaTeX commands (e.g., \sqrt, \int, \alpha)
      try {
        const repaired = candidate.replace(/\\(?!["\\/bfnrtu])/g, '\\\\');
        if (repaired !== candidate) {
          return JSON.parse(repaired);
        }
      } catch (e2) {
        lastErr = e2;
      }
    }

    throw new Error(`JSON parse error: ${lastErr ? lastErr.message : 'Không hợp lệ'}`);
  }

  async function sendGeminiJsonRequest(modelName, apiKey, payload, opts = {}) {
    const expectArray = opts.expectArray !== false;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

    let resp;
    try {
      resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (netErr) {
      clearTimeout(timeoutId);
      if (netErr && netErr.name === 'AbortError') {
        const timeoutError = new Error(
          `Quá thời gian chờ (${GEMINI_TIMEOUT_MS / 1000}s) khi gọi ${modelName}. Mạng đang chậm hoặc đề quá dài — hãy thử lại.`
        );
        timeoutError.isTimeout = true;
        console.error('[QuizStudio Gemini Timeout]', { modelName, timeoutMs: GEMINI_TIMEOUT_MS });
        throw timeoutError;
      }
      const connError = new Error(
        `Lỗi mạng khi kết nối Google AI (${netErr && netErr.message ? netErr.message : 'Failed to fetch'}). Hãy kiểm tra kết nối Internet.`
      );
      connError.isNetworkError = true;
      console.error('[QuizStudio Gemini Network Error]', { modelName, error: netErr });
      throw connError;
    }

    let rawBody;
    try {
      rawBody = await resp.text();
    } catch (readErr) {
      clearTimeout(timeoutId);
      if (readErr && readErr.name === 'AbortError') {
        const timeoutError = new Error(
          `Quá thời gian chờ (${GEMINI_TIMEOUT_MS / 1000}s) khi đọc phản hồi từ ${modelName}.`
        );
        timeoutError.isTimeout = true;
        throw timeoutError;
      }
      throw readErr;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!resp.ok) {
      let apiErrMsg = '';
      let apiErrStatus = '';
      try {
        const errJson = JSON.parse(rawBody);
        if (errJson && errJson.error) {
          apiErrMsg = errJson.error.message || '';
          apiErrStatus = errJson.error.status || '';
        }
      } catch (e) {}

      const isInvalidKey =
        resp.status === 401 ||
        resp.status === 403 ||
        /API_KEY_INVALID|API key not valid|invalid api key/i.test(apiErrMsg + ' ' + rawBody);

      const isQuota = resp.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(apiErrMsg + ' ' + apiErrStatus);

      let detail;
      if (isInvalidKey) {
        detail = `HTTP ${resp.status} — Sai API Key hoặc chưa bật quyền: ${apiErrMsg || snippet200(rawBody)}`;
      } else if (isQuota) {
        detail = `${modelName} (HTTP ${resp.status} — Hết hạn mức/Quota): ${apiErrMsg || snippet200(rawBody)}`;
      } else {
        detail = `${modelName} (HTTP ${resp.status}${apiErrStatus ? ' ' + apiErrStatus : ''}): ${apiErrMsg || snippet200(rawBody)}`;
      }

      console.error('[QuizStudio Gemini HTTP Error]', {
        modelName,
        status: resp.status,
        errorMessage: apiErrMsg,
        rawPreview: snippet200(rawBody),
        rawBody,
      });

      const httpErr = new Error(detail);
      httpErr.httpStatus = resp.status;
      httpErr.apiMessage = apiErrMsg;
      httpErr.isAuthError = isInvalidKey;
      throw httpErr;
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch (e) {
      const detail = `${modelName} (HTTP ${resp.status}) — Phản hồi không phải JSON: ${e.message} | ${snippet200(rawBody)}`;
      console.error('[QuizStudio Gemini Envelope Parse Error]', { modelName, status: resp.status, rawBody, error: e });
      throw new Error(detail);
    }

    const { text, finishReason } = extractGeminiCandidateText(data, modelName, resp.status);

    let parsed;
    try {
      parsed = extractAndParseJSON(text);
    } catch (parseErr) {
      const detail = `${modelName} (HTTP ${resp.status}, finishReason: ${finishReason}) — ${parseErr.message} | ${snippet200(text)}`;
      console.error('[QuizStudio Gemini JSON Parse Error]', {
        modelName,
        status: resp.status,
        finishReason,
        parseError: parseErr.message,
        rawText: text,
      });
      throw new Error(detail);
    }

    if (!expectArray) {
      return parsed;
    }

    if (!Array.isArray(parsed) && parsed && typeof parsed === 'object') {
      const wrappedArr = parsed.questions || parsed.items || parsed.data || parsed.results;
      if (Array.isArray(wrappedArr)) return wrappedArr;
    }

    if (!Array.isArray(parsed)) {
      const detail = `${modelName} (HTTP ${resp.status}, finishReason: ${finishReason}) — Kết quả không phải mảng JSON | ${snippet200(text)}`;
      console.error('[QuizStudio Gemini Non-Array JSON]', { modelName, status: resp.status, finishReason, parsed, rawText: text });
      throw new Error(detail);
    }

    return parsed;
  }

  /**
   * Loops through GEMINI_MODELS in priority order with automatic fallback.
   * Stops immediately on invalid API key or offline network error.
   */
  async function runGeminiWithFallback(apiKey, payload, opts = {}) {
    const errors = [];
    for (let i = 0; i < GEMINI_MODELS.length; i++) {
      const modelName = GEMINI_MODELS[i];
      if (typeof opts.onModelAttempt === 'function') {
        opts.onModelAttempt(modelName, i, errors[errors.length - 1] || null);
      }
      try {
        const result = await sendGeminiJsonRequest(modelName, apiKey, payload, {
          expectArray: opts.expectArray !== false,
        });
        return { result, usedModel: modelName };
      } catch (err) {
        errors.push(err.message);
        if (err.isAuthError || err.isNetworkError) {
          throw err;
        }
        console.warn(`[QuizStudio Gemini Fallback] ${modelName} failed:`, err.message);
      }
    }
    throw new Error(errors.join('\n• '));
  }

  // =========================================================================
  // GEMINI AI VISION OCR + SOLVE (GEMINI 3.x COMPATIBLE, MINIMAL generationConfig)
  // =========================================================================
  function buildVisionExtractAndSolvePrompt(items) {
    const hasPdf = items.some((x) => x.mimeType === 'application/pdf');
    const sourceDesc = hasPdf
      ? 'Người dùng gửi lên file đề thi PDF / ảnh đề cương theo đúng thứ tự.'
      : `Người dùng gửi lên ${items.length} trang ảnh đề cương/đề thi theo đúng thứ tự từ Trang 1 đến Trang ${items.length}.`;

    return [
      'Bạn là chuyên gia OCR học thuật và giải đề thi trắc nghiệm Việt Nam (Toán, Lý, Hóa, Sinh, Anh, Sử, Địa, GDCD, Tin học).',
      sourceDesc,
      'Hãy thực hiện đồng thời 2 nhiệm vụ và trả về MỘT mảng JSON hợp lệ duy nhất:',
      '1. TRÍCH XUẤT CHÍNH XÁC toàn bộ các câu hỏi trắc nghiệm và 4 đáp án A, B, C, D xuất hiện trong tài liệu (không bỏ sót câu nào, giữ nguyên thứ tự).',
      '2. CÔNG THỨC LATEX & ESCAPE JSON BẮT BUỘC: Chuyển toàn bộ công thức Toán/Lý/Hóa sang cú pháp LaTeX bọc trong $ ... $ để KaTeX render. TRONG CHUỖI JSON PHẢI ESCAPE ĐÚNG DẤU GẠCH CHÉO NGƯỢC bằng HAI dấu \\\\ (ví dụ: "$\\\\frac{1}{2}$", "$\\\\sqrt{x}$", "$\\\\text{H}_2\\\\text{O}$").',
      '3. TỰ GIẢI SÚC TÍCH: Viết trường "reasoning" THẬT NGẮN GỌN (1–2 câu tiếng Việt nêu công thức/bước tính chính) TRƯỚC KHI chốt đáp án đúng "answer" ("A", "B", "C" hoặc "D").',
      '',
      'Định dạng JSON bắt buộc cho từng phần tử trong mảng:',
      '[{ "id": 1, "question": "...", "options": { "A": "...", "B": "...", "C": "...", "D": "..." }, "reasoning": "...", "answer": "A" }]',
      'Lưu ý: Chỉ trả về mảng JSON thuần, không thêm lời dẫn. Trong options.A..D chỉ ghi nội dung đáp án, KHÔNG lặp lại tiền tố "A.", "B.", "C.", "D.".',
    ].join('\n');
  }

  function buildVisionExtractAndSolvePayload(items) {
    const parts = [{ text: buildVisionExtractAndSolvePrompt(items) }];
    for (let i = 0; i < items.length; i++) {
      parts.push({
        inlineData: {
          mimeType: items[i].mimeType || 'image/jpeg',
          data: items[i].base64,
        },
      });
    }

    return {
      contents: [
        {
          role: 'user',
          parts,
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    };
  }

  async function runAIVisionOnStagedImages(options = {}) {
    if (state.isScanningVision || state.stagedImages.length === 0) return;

    const apiKey = getStoredApiKey();
    if (!apiKey) {
      showToast('Vui lòng nhập Gemini API Key trong phần Cài đặt để quét đề bằng AI.', 'warning', 5200);
      dom.geminiApiKeyInput.value = '';
      openModal(dom.modalSettings);
      dom.geminiApiKeyInput.focus();
      return;
    }

    const itemsToScan = state.stagedImages.slice();
    const totalBytes = itemsToScan.reduce((s, x) => s + (x.compressedBytes || 0), 0);
    const isDirectPdf = itemsToScan.some((x) => x.mimeType === 'application/pdf');

    state.isScanningVision = true;
    renderStagedImages();
    dom.pdfDropzone.classList.add('is-scanning');
    dom.visionProgressBanner.classList.remove('hidden');
    dom.visionProgressTitle.textContent = isDirectPdf
      ? `Đang gửi file PDF trực tiếp (~${formatBytes(totalBytes)}) tới Gemini AI...`
      : `Đang quét ${itemsToScan.length} ảnh đề cương (~${formatBytes(totalBytes)}) trong 1 request...`;
    dom.visionProgressSubtitle.textContent = `Model: ${GEMINI_MODELS[0]} • Đọc câu hỏi, công thức LaTeX & giải tự động`;
    refreshIcons();

    let results = null;
    let usedModel = GEMINI_MODELS[0];

    try {
      const payload = buildVisionExtractAndSolvePayload(itemsToScan);
      const out = await runGeminiWithFallback(apiKey, payload, {
        expectArray: true,
        onModelAttempt: (modelName, idx, prevErr) => {
          usedModel = modelName;
          if (idx > 0) {
            dom.visionProgressTitle.textContent = `Đang tự động chuyển sang ${modelName}...`;
            dom.visionProgressSubtitle.textContent = `Fallback (${idx + 1}/${GEMINI_MODELS.length}) • ${String(prevErr || '').slice(0, 95)}`;
          } else {
            dom.visionProgressSubtitle.textContent = `Model: ${modelName} • Đọc câu hỏi, công thức LaTeX & giải tự động`;
          }
        },
      });
      results = out.result;
      usedModel = out.usedModel;
    } catch (err) {
      console.error('[QuizStudio AI Vision Error]', err);
      showToast(`Quét AI thất bại:\n• ${err.message}`, 'error', 10000);
    } finally {
      state.isScanningVision = false;
      dom.pdfDropzone.classList.remove('is-scanning');
      dom.visionProgressBanner.classList.add('hidden');
      renderStagedImages();
    }

    if (!results) return;

    const stripOptPrefix = (s) => String(s || '').replace(/^[A-D]\s*[.):]\s*/i, '').trim();
    const visionQuestions = results
      .filter((item) => item && (item.question || item.text))
      .map((item, idx) => {
        const opts = item.options || {};
        const ans = String(item.answer || '').trim().toUpperCase();
        return {
          id: idx + 1,
          text: String(item.question || item.text || '').trim(),
          options: {
            A: stripOptPrefix(opts.A),
            B: stripOptPrefix(opts.B),
            C: stripOptPrefix(opts.C),
            D: stripOptPrefix(opts.D),
          },
          answer: ['A', 'B', 'C', 'D'].includes(ans) ? ans : '',
          reasoning: typeof item.reasoning === 'string' ? item.reasoning.trim() : '',
        };
      });

    if (visionQuestions.length === 0) {
      showToast('AI không tìm thấy câu hỏi trắc nghiệm nào trong tài liệu đã chọn.', 'warning', 5500);
      return;
    }

    // Merge with any text-extracted questions if present
    const combined = [...state.pendingTextQuestions, ...visionQuestions];
    combined.forEach((q, idx) => {
      q.id = idx + 1;
    });

    state.currentLibraryId = null;
    state.questions = combined;
    state.pendingTextQuestions = [];
    state.stagedImages = [];
    state.editingIds.clear();
    state.editingReasoningIds.clear();
    state.activeQuestionId = state.questions[0].id;

    if (options.title) {
      state.title = options.title;
      dom.examTitleInput.value = state.title;
    } else if (!state.title || state.title === 'Đề thi trắc nghiệm mới') {
      state.title = isDirectPdf ? 'Đề thi quét PDF bằng AI' : `Đề cương quét AI (${itemsToScan.length} trang)`;
      dom.examTitleInput.value = state.title;
    }

    state.sourceLabel = options.sourceLabel || `AI • ${usedModel}`;

    renderStagedImages();
    renderAllQuestions();
    switchView('studio', true);
    showToast(
      `AI (${usedModel}) đã đọc & giải xong ${visionQuestions.length} câu hỏi!`,
      'success',
      6000
    );
  }

  // =========================================================================
  // GEMINI AI AUTO-SOLVE & TEST KEY (GEMINI 3.x COMPATIBLE)
  // =========================================================================
  function buildBatchSolvePayload(promptText) {
    return {
      contents: [
        {
          role: 'user',
          parts: [{ text: promptText }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    };
  }

  function buildBatchSolvePrompt(questions) {
    const compactInput = questions.map((q, idx) => ({
      id: idx + 1,
      question: q.text,
      A: q.options.A || '',
      B: q.options.B || '',
      C: q.options.C || '',
      D: q.options.D || '',
    }));

    return [
      'Bạn là chuyên gia giáo dục và giải đề thi trắc nghiệm Việt Nam (Toán, Lý, Hóa, Sinh, Anh, Sử, Địa, GDCD, Tin học).',
      'Hãy giải TOÀN BỘ danh sách câu hỏi dưới đây và trả về MỘT mảng JSON duy nhất.',
      'Yêu cầu bắt buộc cho mỗi phần tử trong mảng JSON:',
      '- "id": số nguyên đúng bằng id của câu hỏi.',
      '- "reasoning": chuỗi giải thích ngắn gọn (1–2 câu tiếng Việt, dùng LaTeX $...$ và escape dấu \\\\ trong JSON). PHẢI suy luận ở "reasoning" trước khi chốt đáp án.',
      '- "answer": chỉ 1 ký tự duy nhất trong ["A", "B", "C", "D"] khớp với suy luận ở trên.',
      '',
      'Định dạng trả về bắt buộc: [{"id":1,"reasoning":"...","answer":"A"}]',
      'Danh sách câu hỏi:',
      JSON.stringify(compactInput),
    ].join('\n');
  }

  async function handleTestApiKey() {
    const key = (dom.geminiApiKeyInput.value || '').trim() || getStoredApiKey();
    const outEl = dom.apiKeyTestResult;
    if (!key) {
      if (outEl) {
        outEl.className = 'rounded-2xl px-3.5 py-2.5 text-xs border border-[#E6B87D]/35 bg-[#E6B87D]/10 text-[#F6DFBC]';
        outEl.textContent = 'Vui lòng nhập Gemini API Key vào ô trên trước khi kiểm tra.';
      }
      dom.geminiApiKeyInput.focus();
      return;
    }

    const btn = dom.btnTestApiKey;
    if (btn) btn.disabled = true;
    if (outEl) {
      outEl.className = 'rounded-2xl px-3.5 py-2.5 text-xs border border-[#7BA3C7]/35 bg-[#7BA3C7]/10 text-[#F2EFE9]';
      outEl.textContent = `Đang kiểm tra kết nối (${GEMINI_MODELS[0]})...`;
    }

    const started = Date.now();
    try {
      const payload = buildBatchSolvePayload('Trả về JSON {"ok":true}');
      const { result, usedModel } = await runGeminiWithFallback(key, payload, {
        expectArray: false,
        onModelAttempt: (modelName, idx) => {
          if (outEl && idx > 0) {
            outEl.textContent = `Đang thử model dự phòng ${modelName}...`;
          }
        },
      });
      const elapsedSec = ((Date.now() - started) / 1000).toFixed(1);
      const okFlag = Boolean(result && (result.ok === true || typeof result === 'object'));
      if (outEl) {
        outEl.className = 'rounded-2xl px-3.5 py-2.5 text-xs border border-[#7FB086]/45 bg-[#7FB086]/15 text-[#CFE6D2]';
        outEl.textContent = okFlag
          ? `✓ Key hoạt động tốt! Model: ${usedModel} (${elapsedSec}s).`
          : `✓ Kết nối thành công với ${usedModel} (${elapsedSec}s).`;
      }
      // Auto-persist verified key cleanly
      setStoredApiKey(key);
    } catch (err) {
      console.error('[QuizStudio Test Key Error]', err);
      if (outEl) {
        outEl.className = 'rounded-2xl px-3.5 py-2.5 text-xs border border-[#D97777]/45 bg-[#D97777]/15 text-[#F4C4C4] whitespace-pre-line break-words';
        outEl.textContent = `✗ Kiểm tra thất bại:\n${err.message}`;
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleAiAutoSolve() {
    if (state.isSolvingAI || state.questions.length === 0) return;

    const apiKey = getStoredApiKey();
    if (!apiKey) {
      showToast('Vui lòng nhập Gemini API Key trong phần Cài đặt trước khi giải bằng AI.', 'warning', 4500);
      dom.geminiApiKeyInput.value = '';
      openModal(dom.modalSettings);
      dom.geminiApiKeyInput.focus();
      return;
    }

    state.isSolvingAI = true;
    updateWorkspaceMode();
    dom.aiProgressBanner.classList.remove('hidden');
    dom.aiProgressTitle.textContent = `Đang giải ${state.questions.length} câu hỏi trong 1 request...`;
    dom.aiProgressSubtitle.textContent = `Model: ${GEMINI_MODELS[0]} • responseMimeType: application/json`;
    refreshIcons();

    const promptText = buildBatchSolvePrompt(state.questions);
    let results = null;
    let usedModel = GEMINI_MODELS[0];

    try {
      const payload = buildBatchSolvePayload(promptText);
      const out = await runGeminiWithFallback(apiKey, payload, {
        expectArray: true,
        onModelAttempt: (modelName, idx, prevErr) => {
          usedModel = modelName;
          if (idx > 0) {
            dom.aiProgressTitle.textContent = `Đang tự động chuyển sang ${modelName}...`;
            dom.aiProgressSubtitle.textContent = `Fallback (${idx + 1}/${GEMINI_MODELS.length}) • ${String(prevErr || '').slice(0, 90)}`;
          }
        },
      });
      results = out.result;
      usedModel = out.usedModel;
    } catch (err) {
      console.error('[QuizStudio AI Solve Error]', err);
      showToast(`Giải AI thất bại:\n• ${err.message}`, 'error', 10000);
    } finally {
      state.isSolvingAI = false;
      dom.aiProgressBanner.classList.add('hidden');
      updateWorkspaceMode();
    }

    if (!results) return;

    let applied = 0;
    const byId = new Map();
    for (const item of results) {
      if (!item || item.id == null) continue;
      byId.set(Number(item.id), item);
    }

    state.questions.forEach((q, idx) => {
      const hit = byId.get(idx + 1) || byId.get(q.id);
      if (!hit) return;
      const ans = String(hit.answer || '').trim().toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(ans)) {
        q.answer = ans;
      }
      if (typeof hit.reasoning === 'string' && hit.reasoning.trim()) {
        q.reasoning = hit.reasoning.trim();
      }
      applied++;
    });

    state.editingIds.clear();
    renderAllQuestions();
    showToast(`AI (${usedModel}) đã giải và điền lời giải cho ${applied}/${state.questions.length} câu hỏi!`, 'success', 5500);
  }

  // =========================================================================
  // BULK ANSWER STRING MODAL
  // =========================================================================
  function parseBulkAnswerString(raw, startIndex) {
    const cleaned = String(raw || '').trim();
    if (!cleaned) return [];

    // Check if user pasted numbered format like "1.A 2.B 3.C"
    const numberedMap = parseAnswerKeyBlock(cleaned);
    const numberedKeys = Object.keys(numberedMap).map(Number).sort((a, b) => a - b);
    if (numberedKeys.length >= 2) {
      return numberedKeys.map((qNum) => ({ qNum, letter: numberedMap[qNum] }));
    }

    // Otherwise extract every A/B/C/D character sequentially
    const letters = cleaned.toUpperCase().match(/[A-D]/g) || [];
    const base = Math.max(1, parseInt(startIndex, 10) || 1);
    return letters.map((letter, idx) => ({ qNum: base + idx, letter }));
  }

  function updateBulkPreview() {
    const startIdx = Math.max(1, parseInt(dom.bulkStartIndex.value, 10) || 1);
    const parsed = parseBulkAnswerString(dom.bulkAnswerTextarea.value, startIdx);
    dom.bulkParsedCount.textContent = `${parsed.length} đáp án hợp lệ`;

    if (parsed.length === 0) {
      dom.bulkPreviewChips.innerHTML = '<span class="text-zinc-500">Chưa có ký tự A/B/C/D nào...</span>';
      return;
    }

    dom.bulkPreviewChips.innerHTML = parsed
      .slice(0, 120)
      .map((item) => {
        const outOfRange = item.qNum > state.questions.length;
        const cls = outOfRange
          ? 'bg-[#D97777]/12 border-[#D97777]/35 text-[#EA9E9E] line-through'
          : 'bg-[#7FB086]/14 border-[#7FB086]/40 text-[#9FD0A6]';
        return `<span class="px-1.5 py-0.5 rounded border ${cls}">${item.qNum}:${item.letter}</span>`;
      })
      .join('');
  }

  function applyBulkAnswers() {
    const startIdx = Math.max(1, parseInt(dom.bulkStartIndex.value, 10) || 1);
    const parsed = parseBulkAnswerString(dom.bulkAnswerTextarea.value, startIdx);
    if (parsed.length === 0) {
      showToast('Không tìm thấy ký tự đáp án A, B, C hoặc D nào.', 'warning');
      return;
    }

    let updated = 0;
    for (const item of parsed) {
      const target = state.questions[item.qNum - 1];
      if (target) {
        target.answer = item.letter;
        updated++;
      }
    }

    closeModal(dom.modalBulkAnswer);
    renderAllQuestions();
    showToast(`Đã cập nhật nhanh đáp án cho ${updated} câu hỏi!`, 'success');
  }

  // =========================================================================
  // INDEXEDDB STORAGE ENGINE (LIBRARY & CUSTOMIZATION — NO 5MB LIMIT)
  // =========================================================================
  const QuizDB = (function () {
    const DB_NAME = 'QuizStudioDB';
    const DB_VERSION = 1;
    let dbPromise = null;

    function open() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('quizzes')) {
            db.createObjectStore('quizzes', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings', { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
      });
      return dbPromise;
    }

    async function getAllQuizzes() {
      try {
        const db = await open();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction('quizzes', 'readonly');
          const req = tx.objectStore('quizzes').getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => reject(req.error);
        });
      } catch (e) {
        try {
          const raw = localStorage.getItem(STORAGE_FALLBACK_LIB);
          return raw ? JSON.parse(raw) : [];
        } catch (e2) {
          return [];
        }
      }
    }

    async function saveQuiz(record) {
      try {
        const db = await open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction('quizzes', 'readwrite');
          tx.objectStore('quizzes').put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (e) {
        const list = await getAllQuizzes();
        const idx = list.findIndex((x) => x.id === record.id);
        if (idx >= 0) list[idx] = record;
        else list.unshift(record);
        try {
          localStorage.setItem(STORAGE_FALLBACK_LIB, JSON.stringify(list));
        } catch (e2) {}
      }
    }

    async function deleteQuiz(id) {
      try {
        const db = await open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction('quizzes', 'readwrite');
          tx.objectStore('quizzes').delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (e) {
        const list = (await getAllQuizzes()).filter((x) => x.id !== id);
        try {
          localStorage.setItem(STORAGE_FALLBACK_LIB, JSON.stringify(list));
        } catch (e2) {}
      }
    }

    async function getSetting(key) {
      try {
        const db = await open();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction('settings', 'readonly');
          const req = tx.objectStore('settings').get(key);
          req.onsuccess = () => resolve(req.result ? req.result.value : null);
          req.onerror = () => reject(req.error);
        });
      } catch (e) {
        try {
          const raw = localStorage.getItem(STORAGE_FALLBACK_UI + '_' + key);
          return raw ? JSON.parse(raw) : null;
        } catch (e2) {
          return null;
        }
      }
    }

    async function saveSetting(key, value) {
      try {
        const db = await open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key, value });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (e) {
        try {
          localStorage.setItem(STORAGE_FALLBACK_UI + '_' + key, JSON.stringify(value));
        } catch (e2) {}
      }
    }

    return { getAllQuizzes, saveQuiz, deleteQuiz, getSetting, saveSetting };
  })();

  // =========================================================================
  // MY QUIZ LIBRARY ("THƯ VIỆN ĐỀ CỦA TÔI") — v1.2
  // =========================================================================
  function formatRelativeDate(ts) {
    try {
      const d = new Date(ts || Date.now());
      return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  async function loadLibraryFromDB() {
    const list = await QuizDB.getAllQuizzes();
    list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    state.libraryQuizzes = list;
    renderLibraryDrawer();
  }

  function renderLibraryDrawer() {
    const count = state.libraryQuizzes.length;
    if (dom.libraryCountBadge) {
      dom.libraryCountBadge.textContent = String(count);
    }

    const hasCurrent = state.questions.length > 0;
    if (dom.btnLibrarySaveCurrent) {
      dom.btnLibrarySaveCurrent.classList.toggle('hidden', !hasCurrent);
    }

    if (!dom.libraryListContainer) return;

    if (count === 0) {
      dom.libraryListContainer.innerHTML = `
        <div class="col-span-full cozy-card py-16 px-8 text-center space-y-4">
          <div class="w-14 h-14 rounded-2xl bg-[#E6B87D]/10 border border-[#E6B87D]/25 mx-auto flex items-center justify-center text-[#E6B87D]">
            <i data-lucide="book-marked" class="w-6 h-6"></i>
          </div>
          <div class="text-base font-semibold text-[#F2EFE9]">Thư viện đề của bạn đang trống</div>
          <p class="text-xs sm:text-sm text-[#98A0B0] max-w-md mx-auto leading-relaxed">
            Sau khi tạo đề từ PDF, ảnh chụp hoặc đề mẫu, bấm <strong>Lưu thư viện</strong> ở không gian Biên tập để lưu lại và mở ra ôn tập bất cứ lúc nào.
          </p>
        </div>
      `;
      refreshIcons();
      return;
    }

    dom.libraryListContainer.innerHTML = state.libraryQuizzes
      .map((item, idx) => {
        const qCount = Array.isArray(item.questions) ? item.questions.length : 0;
        const ansCount = Array.isArray(item.questions) ? item.questions.filter((q) => Boolean(q.answer)).length : 0;
        const isCurrent = state.currentLibraryId === item.id;
        return `
          <div class="library-card p-6 flex flex-col justify-between gap-5 ${isCurrent ? 'border-[#E6B87D]/45' : ''}" style="--stagger-idx:${idx}">
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <h4 class="text-[15px] font-semibold text-[#F2EFE9] truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
                  </div>
                  ${isCurrent ? '<span class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#E6B87D]/15 text-[#E6B87D]">Đang mở trong Biên tập</span>' : ''}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" data-lib-rename="${item.id}" class="btn-icon w-7 h-7 rounded-full flex items-center justify-center" title="Đổi tên đề">
                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                  </button>
                  <button type="button" data-lib-delete="${item.id}" class="btn-icon w-7 h-7 rounded-full flex items-center justify-center hover:text-[#D97777]" title="Xóa đề">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>

              <div class="text-xs text-[#98A0B0] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span class="font-mono text-[#E6B87D]">${qCount} câu</span>
                <span>•</span>
                <span>${ansCount} đáp án</span>
                <span>•</span>
                <span>${item.durationMinutes || 45} phút</span>
              </div>

              <div class="text-[11px] text-[#6C7485]">Cập nhật: ${formatRelativeDate(item.updatedAt)}</div>
            </div>

            <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#FFF8E7]/10">
              <button type="button" data-lib-study="${item.id}"
                class="btn-gold py-2.5 px-3 rounded-full text-xs inline-flex items-center justify-center gap-1.5">
                <i data-lucide="play" class="w-3.5 h-3.5"></i>
                <span>Ôn tập ngay</span>
              </button>
              <button type="button" data-lib-edit="${item.id}"
                class="btn-ghost py-2.5 px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5">
                <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>
                <span>Biên tập</span>
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    refreshIcons();
    requestAnimationFrame(updateNavPillPosition);
  }

  async function saveCurrentExamToLibrary() {
    if (state.questions.length === 0) {
      showToast('Chưa có câu hỏi nào để lưu vào thư viện.', 'warning');
      return;
    }

    const payload = getQuizPayload();
    const existing = state.currentLibraryId
      ? state.libraryQuizzes.find((x) => x.id === state.currentLibraryId)
      : null;

    const now = Date.now();
    const record = {
      id: existing ? existing.id : `quiz_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title: payload.title,
      durationMinutes: payload.durationMinutes,
      questions: payload.questions,
      sourceLabel: state.sourceLabel || 'Thư viện cá nhân',
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    await QuizDB.saveQuiz(record);
    state.currentLibraryId = record.id;
    await loadLibraryFromDB();
    showToast(
      existing ? `Đã cập nhật "${record.title}" trong Thư viện!` : `Đã lưu "${record.title}" vào Thư viện đề của tôi!`,
      'success'
    );
  }

  function loadLibraryRecordIntoStudio(record) {
    if (!record) return;
    state.currentLibraryId = record.id;
    state.title = record.title || 'Đề thi đã lưu';
    state.durationMinutes = record.durationMinutes || 45;
    state.sourceLabel = 'Thư viện của tôi';
    state.rawPdfText = '';
    state.questions = (record.questions || []).map((q, idx) => ({
      id: idx + 1,
      text: q.text || '',
      options: {
        A: (q.options && q.options.A) || '',
        B: (q.options && q.options.B) || '',
        C: (q.options && q.options.C) || '',
        D: (q.options && q.options.D) || '',
      },
      answer: q.answer || '',
      reasoning: q.reasoning || '',
    }));
    state.editingIds.clear();
    state.editingReasoningIds.clear();
    state.activeQuestionId = state.questions.length > 0 ? state.questions[0].id : null;
    dom.examTitleInput.value = state.title;
    dom.examDurationInput.value = String(state.durationMinutes);
    renderAllQuestions();
    renderLibraryDrawer();
  }

  async function renameLibraryQuiz(id) {
    const item = state.libraryQuizzes.find((x) => x.id === id);
    if (!item) return;
    const nextName = prompt('Nhập tên mới cho đề thi:', item.title);
    if (nextName === null) return;
    const trimmed = nextName.trim();
    if (!trimmed) return;

    item.title = trimmed;
    item.updatedAt = Date.now();
    await QuizDB.saveQuiz(item);
    if (state.currentLibraryId === id) {
      state.title = trimmed;
      dom.examTitleInput.value = trimmed;
    }
    await loadLibraryFromDB();
    showToast(`Đã đổi tên thành "${trimmed}".`, 'success', 2600);
  }

  async function deleteLibraryQuiz(id) {
    const item = state.libraryQuizzes.find((x) => x.id === id);
    if (!item) return;
    if (!confirm(`Xóa đề "${item.title}" khỏi Thư viện?`)) return;
    await QuizDB.deleteQuiz(id);
    if (state.currentLibraryId === id) {
      state.currentLibraryId = null;
    }
    await loadLibraryFromDB();
    showToast('Đã xóa đề khỏi Thư viện.', 'info', 2500);
  }

  // =========================================================================
  // APPEARANCE CUSTOMIZER ("TÙY BIẾN GIAO DIỆN") — v1.2
  // =========================================================================
  async function compressLogoFile(file) {
    const img = await loadImageFromFile(file);
    const maxDim = 256;
    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const outW = Math.max(1, Math.round(srcW * scale));
    const outH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(img, 0, 0, outW, outH);
    return canvas.toDataURL('image/png');
  }

  function getActiveBranding() {
    const c = state.customization || DEFAULT_CUSTOMIZATION;
    return {
      appName: (c.appName || 'QuizStudio').trim() || 'QuizStudio',
      logoDataUrl: c.logoDataUrl || '',
      bgImageUrl: c.bgImageUrl || '',
      bgBlur: Number.isFinite(Number(c.bgBlur)) ? Number(c.bgBlur) : 6,
      bgOpacity: Number.isFinite(Number(c.bgOpacity)) ? Number(c.bgOpacity) : 0.72,
    };
  }

  function applyCustomizationToUI() {
    const c = state.customization;
    const appName = (c.appName || 'QuizStudio').trim() || 'QuizStudio';

    // 1. App Name & Document Title
    if (dom.brandNameText) dom.brandNameText.textContent = appName;
    document.title = `${appName} — Đài thiên văn ôn tập`;

    // 2. Header Logo & Dynamic Browser Favicon
    if (dom.brandLogoWrap) {
      if (c.logoDataUrl) {
        dom.brandLogoWrap.innerHTML = `<img src="${escapeHtml(c.logoDataUrl)}" alt="${escapeHtml(appName)}" class="w-full h-full object-cover rounded-full" />`;
      } else {
        dom.brandLogoWrap.innerHTML = '<i data-lucide="compass" class="w-4 h-4 text-[#E6B87D]"></i>';
      }
    }

    if (dom.appFavicon) {
      dom.appFavicon.href = c.logoDataUrl || DEFAULT_FAVICON_HREF;
    }

    // 3. Background Wallpaper + Blur & Overlay Opacity
    const hasBg = Boolean(c.bgImageUrl && c.bgImageUrl.trim());
    document.body.classList.toggle('has-custom-bg', hasBg);
    if (dom.customBgLayer) {
      const inExamView = dom.sharedExamRoot && !dom.sharedExamRoot.classList.contains('hidden');
      dom.customBgLayer.classList.toggle('hidden', !hasBg || inExamView);
      if (hasBg) {
        dom.customBgImage.style.backgroundImage = `url("${c.bgImageUrl.replace(/"/g, '\\"')}")`;
        dom.customBgImage.style.filter = `blur(${c.bgBlur}px)`;
        dom.customBgOverlay.style.backgroundColor = `rgba(13, 17, 23, ${c.bgOpacity})`;
      } else {
        dom.customBgImage.style.backgroundImage = '';
      }
    }

    // 4. Sync Customize Modal Controls & Live Preview
    if (dom.customAppName && document.activeElement !== dom.customAppName) {
      dom.customAppName.value = c.appName || 'QuizStudio';
    }
    if (dom.customLogoPreview) {
      dom.customLogoPreview.innerHTML = c.logoDataUrl
        ? `<img src="${escapeHtml(c.logoDataUrl)}" alt="Logo preview" class="w-full h-full object-cover" />`
        : '<i data-lucide="compass" class="w-5 h-5 text-[#E6B87D]"></i>';
    }
    if (dom.customBgUrlInput && document.activeElement !== dom.customBgUrlInput) {
      dom.customBgUrlInput.value = c.bgImageUrl && !c.bgImageUrl.startsWith('data:') ? c.bgImageUrl : '';
    }
    if (dom.customBgBlur) dom.customBgBlur.value = String(c.bgBlur);
    if (dom.customBgBlurVal) dom.customBgBlurVal.textContent = `${c.bgBlur}px`;
    if (dom.customBgOpacity) dom.customBgOpacity.value = String(Math.round(c.bgOpacity * 100));
    if (dom.customBgOpacityVal) dom.customBgOpacityVal.textContent = `${Math.round(c.bgOpacity * 100)}%`;
    if (dom.customEmbedExport) dom.customEmbedExport.checked = Boolean(c.embedInExport);

    if (dom.customBgPreviewWrap) {
      dom.customBgPreviewWrap.classList.toggle('hidden', !hasBg);
      if (hasBg) {
        dom.customBgPreviewImg.style.backgroundImage = `url("${c.bgImageUrl.replace(/"/g, '\\"')}")`;
        dom.customBgPreviewImg.style.filter = `blur(${Math.min(12, Math.round(c.bgBlur * 0.6))}px)`;
        dom.customBgPreviewOverlay.style.backgroundColor = `rgba(13, 17, 23, ${c.bgOpacity})`;
      }
    }

    refreshIcons();
    requestAnimationFrame(updateNavPillPosition);
  }

  async function saveCustomizationToDB() {
    await QuizDB.saveSetting('ui_customization', state.customization);
  }

  async function loadCustomizationFromDB() {
    const saved = await QuizDB.getSetting('ui_customization');
    if (saved && typeof saved === 'object') {
      state.customization = Object.assign({}, DEFAULT_CUSTOMIZATION, saved);
    }
    applyCustomizationToUI();
  }

  async function resetCustomization() {
    state.customization = Object.assign({}, DEFAULT_CUSTOMIZATION);
    applyCustomizationToUI();
    await saveCustomizationToDB();
    showToast('Đã khôi phục giao diện mặc định của QuizStudio.', 'success');
  }

  // =========================================================================
  // EXAM PLAYER LAUNCH (SHARED #quiz=... & IN-STUDIO SELF-STUDY)
  // =========================================================================
  function launchExamView(quizData, fromSharedLink = false) {
    if (state.examController) {
      state.examController.destroy();
      state.examController = null;
    }

    dom.studioRoot.classList.add('hidden');
    dom.ambientBg.classList.add('hidden');
    if (dom.customBgLayer) dom.customBgLayer.classList.add('hidden');
    dom.sharedExamRoot.classList.remove('hidden');

    state.examController = window.QuizTemplate.mountExamPlayer(dom.sharedExamRoot, quizData, {
      allowReturnToStudio: true,
      branding: getActiveBranding(),
      onReturnToStudio: () => {
        if (fromSharedLink) {
          // Load shared quiz into Studio so user can also inspect or edit it!
          state.currentLibraryId = null;
          state.title = quizData.title || 'Đề thi chia sẻ';
          state.durationMinutes = quizData.durationMinutes || 45;
          state.questions = quizData.questions.map((q, idx) => ({
            id: idx + 1,
            text: q.text || '',
            options: {
              A: (q.options && q.options.A) || '',
              B: (q.options && q.options.B) || '',
              C: (q.options && q.options.C) || '',
              D: (q.options && q.options.D) || '',
            },
            answer: q.answer || '',
            reasoning: q.reasoning || '',
          }));
          state.sourceLabel = 'Từ link chia sẻ';
          dom.examTitleInput.value = state.title;
          dom.examDurationInput.value = String(state.durationMinutes);
          try {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch (e) {}
        }
        exitExamView();
        renderAllQuestions();
        if (fromSharedLink && state.questions.length > 0) {
          switchView('studio', true);
        }
      },
    });
  }

  function exitExamView() {
    if (state.examController) {
      state.examController.destroy();
      state.examController = null;
    }
    dom.sharedExamRoot.classList.add('hidden');
    dom.studioRoot.classList.remove('hidden');
    dom.ambientBg.classList.remove('hidden');
    applyCustomizationToUI();
  }

  // =========================================================================
  // EXPORT HTML & SHARE LINK
  // =========================================================================
  function handleExportHtml() {
    if (state.questions.length === 0) return;
    const payload = getQuizPayload();
    if (state.customization && state.customization.embedInExport) {
      payload.branding = getActiveBranding();
    }
    const htmlStr = window.QuizTemplate.generateStandaloneHTML(payload);

    const blob = new Blob([htmlStr], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyFilename(payload.title)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const embedNote = payload.branding ? ' (đã nhúng Logo & Hình nền tùy biến)' : '';
    showToast(`Đã xuất file ${a.download}${embedNote}!`, 'success');
  }

  function handleOpenShareLink() {
    if (state.questions.length === 0) return;
    const payload = getQuizPayload();
    const compressed = compressQuizPayload(payload);
    const fullUrl = `${PUBLIC_WEB_URL}#quiz=${compressed}`;

    dom.shareLinkInput.value = fullUrl;
    dom.shareLinkOpenTab.href = fullUrl;
    dom.shareLinkStats.textContent = `Độ dài URL: ${fullUrl.length.toLocaleString('vi-VN')} ký tự • ${payload.questions.length} câu hỏi`;
    dom.shareLinkWarning.classList.toggle('hidden', fullUrl.length < 8000);
    openModal(dom.modalShareLink);
  }

  // =========================================================================
  // FILE LOADING (PDF + AUTO SCAN DETECTION + MULTI-IMAGE + CAMERA) & SAMPLE
  // =========================================================================
  function isPdfFile(file) {
    return Boolean(file && (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf'));
  }

  function isImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || '');
  }

  async function handleSelectedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const pdfFiles = files.filter(isPdfFile);
    const imageFiles = files.filter(isImageFile);

    if (pdfFiles.length === 0 && imageFiles.length === 0) {
      showToast('Vui lòng chọn file .pdf hoặc hình ảnh (.jpg, .png, .webp).', 'warning');
      return;
    }

    if (pdfFiles.length > 0 && imageFiles.length === 0) {
      await processPdfFile(pdfFiles[0]);
      return;
    }

    if (imageFiles.length > 0) {
      await addImageFilesToQueue(imageFiles);
    }
  }

  async function processPdfFile(file) {
    if (!file) return;
    if (!isPdfFile(file)) {
      showToast('Vui lòng chọn file định dạng .pdf', 'warning');
      return;
    }

    try {
      switchView('import');
      dom.pdfDropzone.classList.add('is-scanning');
      state.pendingTextQuestions = [];

      const { text, scannedPagesCount, totalPages } = await extractPdfWithScanDetection(file);
      dom.pdfDropzone.classList.remove('is-scanning');
      state.rawPdfText = text;
      dom.rawPdfTextarea.value = text;

      const parsed = parseVietnameseExam(text);
      const cleanName = file.name.replace(/\.pdf$/i, '').trim();
      state.title = cleanName || 'Đề thi từ PDF';
      dom.examTitleInput.value = state.title;

      // Scanned PDF (pages < 30 chars) OR Regex found 0 questions: send raw application/pdf base64 directly (NO canvas!)
      if (scannedPagesCount > 0 || parsed.questions.length === 0) {
        dom.pdfProgressContainer.classList.add('hidden');
        const pdfBase64 = await fileToBase64(file);
        state.stagedImages = [
          {
            uid: nextImageUid(),
            name: file.name,
            dataUrl: '',
            base64: pdfBase64,
            mimeType: 'application/pdf',
            compressedBytes: file.size || Math.round((pdfBase64.length * 3) / 4),
            source: 'pdf-direct',
            totalPages,
          },
        ];
        state.pendingTextQuestions = [];
        renderStagedImages();

        showToast(
          `Phát hiện PDF dạng scan/đặc biệt (${totalPages} trang) — gửi thẳng file PDF (application/pdf) tới Gemini AI!`,
          'info',
          6000
        );

        const sourceLabel = `${file.name} (AI PDF • ${totalPages} trang)`;
        if (getStoredApiKey()) {
          await runAIVisionOnStagedImages({
            autoFromPdf: true,
            title: state.title,
            sourceLabel,
          });
        } else {
          showToast(
            'File PDF đã sẵn sàng bên dưới. Nhập Gemini API Key rồi bấm "Quét & Giải bằng AI".',
            'warning',
            6500
          );
          dom.geminiApiKeyInput.value = '';
          openModal(dom.modalSettings);
          dom.geminiApiKeyInput.focus();
        }
        return;
      }

      // Standard Text PDF flow
      state.sourceLabel = `${file.name} (${totalPages} trang)`;

      state.currentLibraryId = null;
      state.questions = parsed.questions;
      state.editingIds.clear();
      state.editingReasoningIds.clear();
      state.activeQuestionId = state.questions[0].id;
      dom.pdfProgressContainer.classList.add('hidden');
      renderAllQuestions();
      switchView('studio', true);

      const keyMsg =
        parsed.matchedAnswersCount > 0
          ? ` và tự động khớp ${parsed.matchedAnswersCount} đáp án cuối file!`
          : '. Bạn có thể chọn đáp án thủ công, nhập chuỗi nhanh hoặc bấm Giải bằng AI.';
      showToast(`Đã tách thành công ${parsed.questions.length} câu hỏi từ ${totalPages} trang PDF${keyMsg}`, 'success', 5500);
    } catch (err) {
      console.error('PDF extraction error:', err);
      dom.pdfDropzone.classList.remove('is-scanning');
      dom.pdfProgressContainer.classList.add('hidden');
      showToast(`Lỗi đọc file PDF: ${err.message}`, 'error', 5500);
    }
  }

  function loadTextIntoStudio(rawText, sourceName) {
    const parsed = parseVietnameseExam(rawText);
    state.rawPdfText = rawText;
    dom.rawPdfTextarea.value = rawText;

    if (parsed.questions.length === 0) {
      showToast('Không tìm thấy câu hỏi dạng "Câu 1:", "Câu 1." hoặc "Bài 1:". Vui lòng kiểm tra định dạng.', 'warning', 5000);
      return false;
    }

    state.currentLibraryId = null;
    state.questions = parsed.questions;
    state.sourceLabel = sourceName;
    state.editingIds.clear();
    state.editingReasoningIds.clear();
    state.activeQuestionId = state.questions[0].id;
    renderAllQuestions();
    switchView('studio', true);

    const keyMsg = parsed.matchedAnswersCount > 0 ? ` và nhận diện ${parsed.matchedAnswersCount} đáp án.` : '.';
    showToast(`Đã tách thành công ${parsed.questions.length} câu hỏi${keyMsg}`, 'success', 4500);
    return true;
  }

  function loadSampleExam() {
    state.currentLibraryId = null;
    state.title = 'Đề luyện tập tổng hợp Toán – Lý – Hóa (KaTeX Demo)';
    state.durationMinutes = 15;
    state.sourceLabel = 'Đề mẫu KaTeX';
    state.rawPdfText = '';
    dom.examTitleInput.value = state.title;
    dom.examDurationInput.value = String(state.durationMinutes);

    state.questions = [
      {
        id: 1,
        text: 'Tính tích phân $I = \\int_{0}^{1} (3x^2 + 2x)\\,dx$. Giá trị của $I$ bằng:',
        options: {
          A: '$I = 1$',
          B: '$I = 2$',
          C: '$I = 3$',
          D: '$I = 4$',
        },
        answer: 'B',
        reasoning: 'Ta có nguyên hàm của $3x^2 + 2x$ là $F(x) = x^3 + x^2$. Do đó $I = F(1) - F(0) = (1^3 + 1^2) - 0 = 2$. Chọn **B**.',
      },
      {
        id: 2,
        text: 'Một con lắc đơn có chiều dài $\\ell = 1\\text{ m}$ dao động điều hòa tại nơi có gia tốc trọng trường $g = \\pi^2 \\approx 9{,}87\\text{ m/s}^2$. Chu kì dao động $T = 2\\pi\\sqrt{\\dfrac{\\ell}{g}}$ của con lắc là:',
        options: {
          A: '$T = 1\\text{ s}$',
          B: '$T = 2\\text{ s}$',
          C: '$T = 0{,}5\\text{ s}$',
          D: '$T = 4\\text{ s}$',
        },
        answer: 'B',
        reasoning: 'Thay $\\ell = 1\\text{ m}$ và $g = \\pi^2$ vào công thức $T = 2\\pi\\sqrt{\\dfrac{1}{\\pi^2}} = 2\\pi \\cdot \\dfrac{1}{\\pi} = 2\\text{ s}$. Chọn **B**.',
      },
      {
        id: 3,
        text: 'Cho phản ứng hóa học hoàn toàn: $\\text{Fe} + 2\\text{HCl} \\rightarrow \\text{FeCl}_2 + \\text{H}_2\\uparrow$. Khi hòa tan hết $5{,}6\\text{ g}$ sắt ($M_{\\text{Fe}} = 56$) bằng dung dịch $\\text{HCl}$ dư, số mol khí $\\text{H}_2$ thu được là:',
        options: {
          A: '$0{,}05\\text{ mol}$',
          B: '$0{,}10\\text{ mol}$',
          C: '$0{,}15\\text{ mol}$',
          D: '$0{,}20\\text{ mol}$',
        },
        answer: 'B',
        reasoning: 'Số mol sắt: $n_{\\text{Fe}} = \\dfrac{5{,}6}{56} = 0{,}1\\text{ mol}$. Theo phương trình phản ứng, $n_{\\text{H}_2} = n_{\\text{Fe}} = 0{,}10\\text{ mol}$. Chọn **B**.',
      },
      {
        id: 4,
        text: 'Nghiệm của phương trình $\\log_2(x - 1) = 3$ là:',
        options: {
          A: '$x = 7$',
          B: '$x = 8$',
          C: '$x = 9$',
          D: '$x = 10$',
        },
        answer: 'C',
        reasoning: 'Điều kiện $x > 1$. Phương trình tương đương $x - 1 = 2^3 = 8 \\Rightarrow x = 9$ (thỏa mãn). Chọn **C**.',
      },
      {
        id: 5,
        text: 'Trong mặt phẳng phức $Oxy$, môđun của số phức $z = 3 - 4i$ là $|z| = \\sqrt{a^2 + b^2}$ có giá trị bằng:',
        options: {
          A: '$5$',
          B: '$7$',
          C: '$\\sqrt{7}$',
          D: '$25$',
        },
        answer: 'A',
        reasoning: 'Ta có $|z| = \\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$. Chọn **A**.',
      },
    ];

    state.editingIds.clear();
    state.editingReasoningIds.clear();
    state.activeQuestionId = 1;
    renderAllQuestions();
    switchView('studio', true);
    showToast('Đã nạp đề mẫu Toán – Lý – Hóa hỗ trợ công thức KaTeX!', 'success');
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // Metadata inputs
    dom.examTitleInput.addEventListener('input', (e) => {
      state.title = e.target.value;
    });

    dom.examDurationInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val) && val > 0) state.durationMinutes = val;
    });

    // Dropzone click, multi-file picker, camera capture & drag-and-drop
    dom.pdfDropzone.addEventListener('click', (e) => {
      if (e.target.closest('#btn-capture-camera') || e.target.closest('#btn-pick-files')) return;
      dom.pdfFileInput.click();
    });

    dom.btnPickFiles.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.pdfFileInput.click();
    });

    dom.btnCaptureCamera.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.cameraFileInput.click();
    });

    dom.pdfFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleSelectedFiles(e.target.files);
      }
      dom.pdfFileInput.value = '';
    });

    dom.cameraFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleSelectedFiles(e.target.files);
      }
      dom.cameraFileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach((ev) => {
      dom.pdfDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dom.pdfDropzone.classList.add('drag-active');
      });
    });

    ['dragleave', 'drop'].forEach((ev) => {
      dom.pdfDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dom.pdfDropzone.classList.remove('drag-active');
      });
    });

    dom.pdfDropzone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleSelectedFiles(e.dataTransfer.files);
      }
    });

    // Image Staging Panel Controls & Drag-and-Drop Reorder
    dom.btnStagingAddMore.addEventListener('click', () => dom.pdfFileInput.click());
    dom.btnStagingCameraMore.addEventListener('click', () => dom.cameraFileInput.click());
    dom.btnStagingClear.addEventListener('click', () => {
      clearStagedImages();
      showToast('Đã xóa danh sách ảnh chờ quét.', 'info', 2200);
    });
    dom.btnScanAiVision.addEventListener('click', () => runAIVisionOnStagedImages());

    dom.imageThumbnailGrid.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-thumb]');
      if (removeBtn) {
        removeStagedImage(removeBtn.getAttribute('data-remove-thumb'));
        return;
      }

      const moveBtn = e.target.closest('[data-move-thumb]');
      if (moveBtn && !moveBtn.disabled) {
        const idx = Number(moveBtn.getAttribute('data-move-thumb'));
        const dir = Number(moveBtn.getAttribute('data-dir'));
        moveStagedImage(idx, idx + dir);
      }
    });

    dom.imageThumbnailGrid.addEventListener('dragstart', (e) => {
      const card = e.target.closest('[data-thumb-index]');
      if (!card) return;
      state.dragSrcIndex = Number(card.getAttribute('data-thumb-index'));
      card.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(state.dragSrcIndex));
      }
    });

    dom.imageThumbnailGrid.addEventListener('dragover', (e) => {
      const card = e.target.closest('[data-thumb-index]');
      if (!card || state.dragSrcIndex === null) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      $$('.thumb-card.drag-over').forEach((el) => {
        if (el !== card) el.classList.remove('drag-over');
      });
      card.classList.add('drag-over');
    });

    dom.imageThumbnailGrid.addEventListener('dragleave', (e) => {
      const card = e.target.closest('[data-thumb-index]');
      if (card) card.classList.remove('drag-over');
    });

    dom.imageThumbnailGrid.addEventListener('drop', (e) => {
      const card = e.target.closest('[data-thumb-index]');
      if (!card || state.dragSrcIndex === null) return;
      e.preventDefault();
      const targetIndex = Number(card.getAttribute('data-thumb-index'));
      const srcIndex = state.dragSrcIndex;
      state.dragSrcIndex = null;
      $$('.thumb-card.drag-over, .thumb-card.dragging').forEach((el) => {
        el.classList.remove('drag-over', 'dragging');
      });
      moveStagedImage(srcIndex, targetIndex);
    });

    dom.imageThumbnailGrid.addEventListener('dragend', () => {
      state.dragSrcIndex = null;
      $$('.thumb-card.drag-over, .thumb-card.dragging').forEach((el) => {
        el.classList.remove('drag-over', 'dragging');
      });
    });

    // Floating Pill Navbar Tabs & Brand Home
    $$('.nav-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.getAttribute('data-nav-view'), true);
      });
    });

    if (dom.btnBrandHome) {
      dom.btnBrandHome.addEventListener('click', () => switchView('import', true));
    }

    window.addEventListener('resize', () => requestAnimationFrame(updateNavPillPosition));

    // Empty Studio shortcuts
    if (dom.btnEmptyGotoImport) {
      dom.btnEmptyGotoImport.addEventListener('click', () => switchView('import', true));
    }
    if (dom.btnEmptyAddFirst) {
      dom.btnEmptyAddFirst.addEventListener('click', () => dom.btnAddQuestion.click());
    }

    // Sample & Paste buttons
    dom.btnLoadSample.addEventListener('click', loadSampleExam);
    dom.btnOpenPasteModal.addEventListener('click', () => {
      openModal(dom.modalPasteText);
      dom.pasteExamTextarea.focus();
    });
    dom.btnParsePastedText.addEventListener('click', () => {
      const txt = dom.pasteExamTextarea.value;
      if (!txt.trim()) {
        showToast('Vui lòng dán nội dung đề thi vào ô trước.', 'warning');
        return;
      }
      if (loadTextIntoStudio(txt, 'Văn bản dán')) {
        closeModal(dom.modalPasteText);
      }
    });

    // Raw text inspector
    dom.btnToggleRawLog.addEventListener('click', () => {
      dom.rawPdfTextarea.value = state.rawPdfText;
      openModal(dom.modalRawText);
    });
    dom.btnReparseRawText.addEventListener('click', () => {
      if (loadTextIntoStudio(dom.rawPdfTextarea.value, state.sourceLabel || 'Văn bản PDF')) {
        closeModal(dom.modalRawText);
      }
    });

    // Palette filters
    $$('.palette-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.paletteFilter = btn.getAttribute('data-filter') || 'all';
        $$('.palette-filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        updateStatsAndPalette();
      });
    });

    // Palette navigation click
    dom.questionPalette.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-palette-id]');
      if (!btn) return;
      const qId = Number(btn.getAttribute('data-palette-id'));
      state.activeQuestionId = qId;
      updateStatsAndPalette();
      $$('.question-card.card-focused').forEach((c) => c.classList.remove('card-focused'));
      const card = document.getElementById(`studio-q-${qId}`);
      if (card) {
        card.classList.add('card-focused');
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Add question
    dom.btnAddQuestion.addEventListener('click', () => {
      const nextId = state.questions.length + 1;
      state.questions.push({
        id: nextId,
        text: '',
        options: { A: '', B: '', C: '', D: '' },
        answer: '',
        reasoning: '',
      });
      state.editingIds.add(nextId);
      state.activeQuestionId = nextId;
      renderAllQuestions();
      const card = document.getElementById(`studio-q-${nextId}`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Clear all
    dom.btnClearAll.addEventListener('click', () => {
      if (!confirm('Xóa toàn bộ câu hỏi hiện tại để tạo đề mới?')) return;
      state.currentLibraryId = null;
      state.questions = [];
      state.rawPdfText = '';
      state.sourceLabel = '';
      state.editingIds.clear();
      state.editingReasoningIds.clear();
      state.activeQuestionId = null;
      renderAllQuestions();
      renderLibraryDrawer();
    });

    // Self-Study Launch ("Bắt đầu ôn tập" -> Focus View)
    const startDirectStudy = () => {
      if (state.questions.length === 0) return;
      launchExamView(getQuizPayload(), false);
    };
    dom.btnPreviewExam.addEventListener('click', startDirectStudy);

    // My Library Actions
    dom.btnSaveLibrary.addEventListener('click', saveCurrentExamToLibrary);
    if (dom.btnLibrarySaveCurrent) dom.btnLibrarySaveCurrent.addEventListener('click', saveCurrentExamToLibrary);

    dom.libraryListContainer.addEventListener('click', (e) => {
      const studyBtn = e.target.closest('[data-lib-study]');
      if (studyBtn) {
        const rec = state.libraryQuizzes.find((x) => x.id === studyBtn.getAttribute('data-lib-study'));
        if (rec) {
          loadLibraryRecordIntoStudio(rec);
          launchExamView(getQuizPayload(), false);
        }
        return;
      }

      const editBtn = e.target.closest('[data-lib-edit]');
      if (editBtn) {
        const rec = state.libraryQuizzes.find((x) => x.id === editBtn.getAttribute('data-lib-edit'));
        if (rec) {
          loadLibraryRecordIntoStudio(rec);
          switchView('studio', true);
          showToast(`Đã mở "${rec.title}" trong không gian Biên tập.`, 'info', 2500);
        }
        return;
      }

      const renameBtn = e.target.closest('[data-lib-rename]');
      if (renameBtn) {
        renameLibraryQuiz(renameBtn.getAttribute('data-lib-rename'));
        return;
      }

      const delBtn = e.target.closest('[data-lib-delete]');
      if (delBtn) {
        deleteLibraryQuiz(delBtn.getAttribute('data-lib-delete'));
      }
    });

    // Appearance Customizer Modal (v1.2)
    dom.btnOpenCustomize.addEventListener('click', () => {
      applyCustomizationToUI();
      openModal(dom.modalCustomize);
    });

    dom.customAppName.addEventListener('input', (e) => {
      state.customization.appName = e.target.value;
      applyCustomizationToUI();
      saveCustomizationToDB();
    });

    dom.btnUploadLogo.addEventListener('click', () => dom.customLogoInput.click());
    dom.customLogoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      dom.customLogoInput.value = '';
      if (!file) return;
      try {
        const logoUrl = await compressLogoFile(file);
        state.customization.logoDataUrl = logoUrl;
        applyCustomizationToUI();
        await saveCustomizationToDB();
        showToast('Đã cập nhật Logo & Favicon trình duyệt!', 'success');
      } catch (err) {
        showToast(err.message || 'Không thể tải ảnh Logo.', 'error');
      }
    });

    dom.btnClearLogo.addEventListener('click', async () => {
      state.customization.logoDataUrl = '';
      applyCustomizationToUI();
      await saveCustomizationToDB();
      showToast('Đã gỡ Logo tùy biến.', 'info', 2200);
    });

    dom.btnUploadBg.addEventListener('click', () => dom.customBgFileInput.click());
    dom.customBgFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      dom.customBgFileInput.value = '';
      if (!file) return;
      try {
        const compressed = await compressImageFile(file, 1920, 0.82);
        state.customization.bgImageUrl = compressed.dataUrl;
        applyCustomizationToUI();
        await saveCustomizationToDB();
        showToast(`Đã áp dụng hình nền (~${formatBytes(compressed.compressedBytes)})!`, 'success');
      } catch (err) {
        showToast(err.message || 'Không thể tải hình nền.', 'error');
      }
    });

    dom.customBgUrlInput.addEventListener('change', async (e) => {
      const url = e.target.value.trim();
      state.customization.bgImageUrl = url;
      applyCustomizationToUI();
      await saveCustomizationToDB();
      if (url) showToast('Đã áp dụng hình nền từ liên kết!', 'success', 2500);
    });

    dom.btnClearBg.addEventListener('click', async () => {
      state.customization.bgImageUrl = '';
      dom.customBgUrlInput.value = '';
      applyCustomizationToUI();
      await saveCustomizationToDB();
      showToast('Đã gỡ hình nền.', 'info', 2200);
    });

    dom.customBgBlur.addEventListener('input', (e) => {
      state.customization.bgBlur = Number(e.target.value) || 0;
      applyCustomizationToUI();
      saveCustomizationToDB();
    });

    dom.customBgOpacity.addEventListener('input', (e) => {
      const pct = Math.max(0, Math.min(95, Number(e.target.value) || 0));
      state.customization.bgOpacity = Number((pct / 100).toFixed(2));
      applyCustomizationToUI();
      saveCustomizationToDB();
    });

    dom.customEmbedExport.addEventListener('change', (e) => {
      state.customization.embedInExport = Boolean(e.target.checked);
      saveCustomizationToDB();
    });

    dom.btnResetCustomize.addEventListener('click', resetCustomization);

    // Question cards delegated click events
    dom.questionsList.addEventListener('click', (e) => {
      const target = e.target;

      // Toggle Edit mode
      const editBtn = target.closest('[data-toggle-edit]');
      if (editBtn) {
        const qId = Number(editBtn.getAttribute('data-toggle-edit'));
        if (state.editingIds.has(qId)) {
          state.editingIds.delete(qId);
        } else {
          state.editingIds.add(qId);
        }
        state.activeQuestionId = qId;
        rerenderSingleCard(qId);
        return;
      }

      // Delete question
      const delBtn = target.closest('[data-delete-q]');
      if (delBtn) {
        const qId = Number(delBtn.getAttribute('data-delete-q'));
        state.questions = state.questions.filter((q) => q.id !== qId);
        state.editingIds.delete(qId);
        state.editingReasoningIds.delete(qId);
        reindexQuestions();
        renderAllQuestions();
        showToast('Đã xóa câu hỏi.', 'info', 2200);
        return;
      }

      // Smooth Accordion toggle for AI Reasoning in Studio
      const accBtn = target.closest('[data-toggle-studio-acc]');
      if (accBtn) {
        const qId = accBtn.getAttribute('data-toggle-studio-acc');
        const box = dom.questionsList.querySelector(`[data-studio-accordion="${qId}"]`);
        if (box) box.classList.toggle('is-open');
        return;
      }

      // Toggle reasoning inline edit
      const editReasonBtn = target.closest('[data-toggle-edit-reasoning]');
      if (editReasonBtn) {
        const qId = Number(editReasonBtn.getAttribute('data-toggle-edit-reasoning'));
        state.editingReasoningIds.add(qId);
        rerenderSingleCard(qId);
        return;
      }

      const doneReasonBtn = target.closest('[data-done-reasoning]');
      if (doneReasonBtn) {
        const qId = Number(doneReasonBtn.getAttribute('data-done-reasoning'));
        state.editingReasoningIds.delete(qId);
        rerenderSingleCard(qId);
        return;
      }

      // Set correct answer (Local Mode)
      const ansTarget = target.closest('[data-set-answer]');
      if (ansTarget) {
        // Don't hijack clicks inside text inputs
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        const qId = Number(ansTarget.getAttribute('data-set-answer'));
        const letter = ansTarget.getAttribute('data-letter');
        const q = state.questions.find((x) => x.id === qId);
        if (q) {
          q.answer = q.answer === letter ? '' : letter;
          state.activeQuestionId = qId;
          rerenderSingleCard(qId);
        }
      }
    });

    // Double-click stem to enter quick edit mode
    dom.questionsList.addEventListener('dblclick', (e) => {
      const stemEl = e.target.closest('[data-dblclick-edit]');
      if (!stemEl) return;
      const qId = Number(stemEl.getAttribute('data-dblclick-edit'));
      state.editingIds.add(qId);
      state.activeQuestionId = qId;
      rerenderSingleCard(qId);
    });

    // Live input updates inside Edit Mode (with instant KaTeX preview)
    dom.questionsList.addEventListener('input', (e) => {
      const target = e.target;

      if (target.hasAttribute('data-edit-stem')) {
        const qId = Number(target.getAttribute('data-edit-stem'));
        const q = state.questions.find((x) => x.id === qId);
        if (q) {
          q.text = target.value;
          const preview = dom.questionsList.querySelector(`[data-preview-stem="${qId}"]`);
          if (preview) {
            const hasMath = q.text.includes('$') || q.text.includes('\\(');
            preview.classList.toggle('hidden', !hasMath);
            if (hasMath) {
              preview.innerHTML = formatDisplayText(q.text);
              renderKaTeXIn(preview);
            }
          }
        }
        return;
      }

      if (target.hasAttribute('data-edit-opt')) {
        const qId = Number(target.getAttribute('data-edit-opt'));
        const letter = target.getAttribute('data-letter');
        const q = state.questions.find((x) => x.id === qId);
        if (q && letter) {
          q.options[letter] = target.value;
          const preview = dom.questionsList.querySelector(`[data-preview-opt="${qId}-${letter}"]`);
          if (preview) {
            const hasMath = target.value.includes('$') || target.value.includes('\\(');
            preview.classList.toggle('hidden', !hasMath);
            if (hasMath) {
              preview.innerHTML = formatDisplayText(target.value);
              renderKaTeXIn(preview);
            }
          }
        }
        return;
      }

      if (target.hasAttribute('data-edit-reasoning')) {
        const qId = Number(target.getAttribute('data-edit-reasoning'));
        const q = state.questions.find((x) => x.id === qId);
        if (q) {
          q.reasoning = target.value;
          updateStatsAndPalette();
        }
      }
    });

    // Header Actions
    const openBulkModal = () => {
      dom.bulkStartIndex.value = '1';
      dom.bulkAnswerTextarea.value = '';
      updateBulkPreview();
      openModal(dom.modalBulkAnswer);
      dom.bulkAnswerTextarea.focus();
    };
    dom.btnBulkAnswer.addEventListener('click', openBulkModal);
    dom.bulkAnswerTextarea.addEventListener('input', updateBulkPreview);
    dom.bulkStartIndex.addEventListener('input', updateBulkPreview);
    dom.btnApplyBulkAnswer.addEventListener('click', applyBulkAnswers);

    dom.btnAiSolve.addEventListener('click', handleAiAutoSolve);
    dom.btnExportHtml.addEventListener('click', handleExportHtml);
    dom.btnShareLink.addEventListener('click', handleOpenShareLink);

    // Copy Share Link
    dom.btnCopyShareLink.addEventListener('click', async () => {
      const val = dom.shareLinkInput.value;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast('Đã sao chép đường dẫn bài thi vào bộ nhớ tạm!', 'success');
      } catch (e) {
        dom.shareLinkInput.select();
        document.execCommand('copy');
        showToast('Đã sao chép đường dẫn bài thi!', 'success');
      }
    });

    // Settings Modal
    dom.btnOpenSettings.addEventListener('click', () => {
      dom.geminiApiKeyInput.value = getStoredApiKey();
      dom.geminiApiKeyInput.type = 'password';
      if (dom.apiKeyTestResult) {
        dom.apiKeyTestResult.className = 'hidden';
        dom.apiKeyTestResult.textContent = '';
      }
      openModal(dom.modalSettings);
      dom.geminiApiKeyInput.focus();
    });

    if (dom.btnTestApiKey) {
      dom.btnTestApiKey.addEventListener('click', handleTestApiKey);
    }

    dom.btnToggleKeyVisibility.addEventListener('click', () => {
      const isHidden = dom.geminiApiKeyInput.type === 'password';
      dom.geminiApiKeyInput.type = isHidden ? 'text' : 'password';
      dom.btnToggleKeyVisibility.innerHTML = isHidden
        ? '<i data-lucide="eye-off" class="w-4 h-4"></i>'
        : '<i data-lucide="eye" class="w-4 h-4"></i>';
      refreshIcons();
    });

    dom.btnSaveApiKey.addEventListener('click', () => {
      const val = dom.geminiApiKeyInput.value.trim();
      setStoredApiKey(val);
      closeModal(dom.modalSettings);
      showToast(val ? 'Đã lưu Gemini API Key vào localStorage.' : 'Đã xóa Gemini API Key.', 'success');
    });

    dom.btnDeleteApiKey.addEventListener('click', () => {
      dom.geminiApiKeyInput.value = '';
      setStoredApiKey('');
      showToast('Đã xóa Gemini API Key khỏi trình duyệt.', 'info');
    });

    // Universal Modal Close buttons & Backdrop click & Escape key
    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.getAttribute('data-close-modal')));
      });
    });

    $$('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.modal-backdrop:not(.hidden)').forEach((m) => closeModal(m));
      }
    });

    window.addEventListener('hashchange', handleUrlHashOnBootOrChange);
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function init() {
    // Defensively unregister any stale Service Workers so users never stay stuck on cached assets
    if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister().catch(() => {}));
      }).catch(() => {});
    }

    updateApiKeyStatusUI();
    bindEvents();
    renderAllQuestions();
    switchView('import');
    refreshIcons();
    await Promise.all([loadCustomizationFromDB(), loadLibraryFromDB()]);
    requestAnimationFrame(updateNavPillPosition);
    handleUrlHashOnBootOrChange();

    // Ensure KaTeX & Floating Pill position settle once fonts/scripts finish loading
    window.addEventListener('load', () => {
      updateNavPillPosition();
      if (state.questions.length > 0) {
        renderKaTeXIn(dom.questionsList);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
