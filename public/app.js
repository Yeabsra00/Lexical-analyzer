/**
 * Lexical Analyzer — Frontend
 *
 * Handles API calls, table rendering, file uploads,
 * sorting, CSV export, and theme toggling.
 */

(function () {
  'use strict';

  // ─── DOM References ──────────────────────────────────────────────────
  const codeInput = document.getElementById('codeInput');
  const fileInput = document.getElementById('fileInput');
  const fileUploadTrigger = document.querySelector('.file-upload-trigger');
  const fileName = document.getElementById('fileName');
  const convertBtn = document.getElementById('convertBtn');
  const clearBtn = document.getElementById('clearBtn');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const errorMessage = document.getElementById('errorMessage');
  const errorText = document.getElementById('errorText');
  const resultsPanel = document.getElementById('resultsPanel');
  const resultsBody = document.getElementById('resultsBody');
  const resultCount = document.getElementById('resultCount');
  const statsPanel = document.getElementById('statsPanel');
  const statTotal = document.getElementById('statTotal');
  const statErrors = document.getElementById('statErrors');
  const statLines = document.getElementById('statLines');
  const statKeywords = document.getElementById('statKeywords');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const copyBtn = document.getElementById('copyBtn');
  const themeToggle = document.getElementById('themeToggle');
  const alertCloseBtn = document.getElementById('alertCloseBtn');

  // ─── State ───────────────────────────────────────────────────────────
  let currentTokens = [];
  let currentStats = {};
  let currentSort = { key: null, asc: true };

  // ─── Alert Close ─────────────────────────────────────────────────────
  alertCloseBtn.addEventListener('click', () => {
    errorMessage.hidden = true;
  });

  // ─── Theme ───────────────────────────────────────────────────────────
  function getTheme() {
    return localStorage.getItem('theme') || 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }

  setTheme(getTheme());

  themeToggle.addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });

  // ─── File Upload ─────────────────────────────────────────────────────
  fileUploadTrigger.addEventListener('click', () => fileInput.click());

  fileUploadTrigger.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileUploadTrigger.classList.add('dragover');
  });

  fileUploadTrigger.addEventListener('dragleave', () => {
    fileUploadTrigger.classList.remove('dragover');
  });

  fileUploadTrigger.addEventListener('drop', (e) => {
    e.preventDefault();
    fileUploadTrigger.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      handleFileSelect();
    }
  });

  fileInput.addEventListener('change', handleFileSelect);

  function handleFileSelect() {
    const file = fileInput.files[0];
    if (file) {
      fileName.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (e) => {
        codeInput.value = e.target.result;
      };
      reader.readAsText(file);
    }
  }

  // ─── Clear ───────────────────────────────────────────────────────────
  clearBtn.addEventListener('click', () => {
    codeInput.value = '';
    fileInput.value = '';
    fileName.textContent = 'Upload file';
    resultsPanel.hidden = true;
    statsPanel.hidden = true;
    errorMessage.hidden = true;
    currentTokens = [];
    currentStats = {};
  });

  // ─── Analyze ─────────────────────────────────────────────────────────
  convertBtn.addEventListener('click', analyze);

  codeInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      analyze();
    }
  });

  async function analyze() {
    const code = codeInput.value.trim();

    if (!code && !fileInput.files.length) {
      showError('Paste source code or upload a file.');
      return;
    }

    if (!code && fileInput.files.length) {
      await handleFileUpload();
      return;
    }

    if (code) {
      await analyzeCode(code);
    }
  }

  async function handleFileUpload() {
    const file = fileInput.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    showLoading(true);
    hideError();

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      handleResponse(data);
    } catch (err) {
      showError('Network error. Is the server running?');
    } finally {
      showLoading(false);
    }
  }

  async function analyzeCode(code) {
    showLoading(true);
    hideError();

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();
      handleResponse(data);
    } catch (err) {
      showError('Network error. Is the server running?');
    } finally {
      showLoading(false);
    }
  }

  // ─── Handle Response ─────────────────────────────────────────────────
  function handleResponse(data) {
    if (!data.success) {
      showError(data.error || 'Analysis failed.');
      return;
    }

    if (!data.tokens || data.tokens.length === 0) {
      showError('No tokens produced. The input may be empty.');
      return;
    }

    currentTokens = data.tokens;
    currentStats = data.stats;

    renderStats(data.stats);
    renderTable(data.tokens);
    resultsPanel.hidden = false;
    statsPanel.hidden = false;
  }

  // ─── Render Stats ────────────────────────────────────────────────────
  function renderStats(stats) {
    const errorCount = stats.errorCount || 0;
    statTotal.textContent = stats.totalTokens || 0;
    statErrors.textContent = errorCount;
    statLines.textContent = stats.totalLines || 0;
    statKeywords.textContent = currentTokens.filter(t => t.type === 'KEYWORD').length;
    // Only highlight error metric red when there are actual errors
    statErrors.parentElement.classList.toggle('metric-error', errorCount > 0);
  }

  // ─── Render Table ────────────────────────────────────────────────────
  function renderTable(tokens) {
    resultsBody.innerHTML = '';

    if (tokens.length === 0) {
      resultsBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:32px;color:var(--color-text-tertiary);font-family:var(--font-sans)">No tokens found.</td></tr>';
      resultCount.textContent = '0 tokens';
      return;
    }

    const sorted = sortTokens([...tokens]);

    for (const token of sorted) {
      const row = document.createElement('tr');
      if (token.type === 'ERROR') {
        row.classList.add('row-error');
      }

      const typeClass = token.type.toLowerCase();
      row.innerHTML =
        '<td>' + escapeHtml(token.lexeme) + '</td>' +
        '<td class="type-cell"><span class="token-badge ' + typeClass + '">' + escapeHtml(token.type) + '</span></td>' +
        '<td>' + token.line + '</td>' +
        '<td>' + token.col + '</td>';

      resultsBody.appendChild(row);
    }

    resultCount.textContent = tokens.length + ' token' + (tokens.length !== 1 ? 's' : '');

    // Update sort indicators
    document.querySelectorAll('.table th').forEach(th => {
      const key = th.dataset.sort;
      th.classList.toggle('active', key === currentSort.key);
      const icon = th.querySelector('.sort-icon');
      if (key === currentSort.key) {
        icon.innerHTML = currentSort.asc ? '&#8593;' : '&#8595;';
      } else {
        icon.innerHTML = '&#8597;';
      }
    });
  }

  // ─── Sorting ─────────────────────────────────────────────────────────
  function sortTokens(tokens) {
    if (!currentSort.key) return tokens;

    return tokens.sort((a, b) => {
      let valA = a[currentSort.key];
      let valB = b[currentSort.key];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return currentSort.asc ? -1 : 1;
      if (valA > valB) return currentSort.asc ? 1 : -1;
      return 0;
    });
  }

  document.querySelectorAll('.table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (currentSort.key === key) {
        currentSort.asc = !currentSort.asc;
      } else {
        currentSort.key = key;
        currentSort.asc = true;
      }
      renderTable(currentTokens);
    });
  });

  // ─── Export CSV ──────────────────────────────────────────────────────
  exportCsvBtn.addEventListener('click', () => {
    if (!currentTokens.length) return;

    const headers = ['Lexeme', 'Token Type', 'Line', 'Column'];
    const rows = currentTokens.map(t => [
      '"' + t.lexeme.replace(/"/g, '""') + '"',
      t.type,
      t.line,
      t.col,
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'lexical-analysis-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  // ─── Copy Table ──────────────────────────────────────────────────────
  copyBtn.addEventListener('click', () => {
    if (!currentTokens.length) return;

    const headers = ['Lexeme', 'Type', 'Line', 'Col'];
    const rows = currentTokens.map(t => [t.lexeme, t.type, t.line, t.col]);
    const text = [headers.join('\t'), ...rows.map(r => r.join('\t'))].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      const original = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = original; }, 2000);
    }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    });
  });

  // ─── Helpers ─────────────────────────────────────────────────────────
  function showLoading(visible) {
    loadingIndicator.hidden = !visible;
    convertBtn.disabled = visible;
    convertBtn.innerHTML = visible
      ? '<div class="spinner" style="width:14px;height:14px;border-width:2px;margin:0"></div> Analyzing'
      : '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 3l12 7-12 7V3z" fill="currentColor"/></svg> Analyze';
  }

  function showError(msg) {
    errorText.textContent = msg;
    errorMessage.hidden = false;
    resultsPanel.hidden = true;
    statsPanel.hidden = true;
  }

  function hideError() {
    errorMessage.hidden = true;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

})();
