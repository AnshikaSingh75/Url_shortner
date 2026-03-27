  const API_BASE = '/api/urls';

  const urlInput    = document.getElementById('urlInput');
  const shortenBtn  = document.getElementById('shortenBtn');
  const errorMsg    = document.getElementById('errorMsg');
  const result      = document.getElementById('result');
  const resultLink  = document.getElementById('resultLink');
  const copyBtn     = document.getElementById('copyBtn');
  const statsStrip  = document.getElementById('statsStrip');
  const statClicks  = document.getElementById('statClicks');
  const statCreated = document.getElementById('statCreated');

  let currentShortCode = null;

  shortenBtn.addEventListener('click', handleShorten);
  urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleShorten();
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(resultLink.href).then(() => {
      copyBtn.textContent = 'copied!';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'copy';
        copyBtn.classList.remove('copied');
      }, 2000);
    });
  });

  async function handleShorten() {
    const originalUrl = urlInput.value.trim();

    clearState();

    if (!originalUrl) {
      showError('Please enter a URL first.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl }),
      });

      const json = await res.json();

      if (!res.ok) {
        showError(json.message || 'Something went wrong. Please try again.');
        return;
      }

      currentShortCode = json.data.shortCode;
      showResult(json.data);
    } catch {
      showError('Could not reach the server. Is it running?');
    } finally {
      setLoading(false);
    }
  }

  function showResult(data) {
    resultLink.href = data.shortUrl;
    resultLink.textContent = data.shortUrl;
    result.classList.add('visible');

    statClicks.innerHTML = `↗ <span id="clickCountValue">${data.clickCount}</span> clicks`;
    statCreated.textContent = `· created ${formatDate(data.createdAt)}`;

    if (!document.getElementById('refreshStatsBtn')) {
      const refreshBtn = document.createElement('button');
      refreshBtn.id = 'refreshStatsBtn';
      refreshBtn.className = 'btn-copy';
      refreshBtn.textContent = 'refresh stats';
      refreshBtn.style.marginLeft = '8px';
      refreshBtn.addEventListener('click', fetchLatestStats);
      statsStrip.appendChild(refreshBtn);
    }

    statsStrip.classList.add('visible');
  }

  async function fetchLatestStats() {
    if (!currentShortCode) return;

    const refreshBtn = document.getElementById('refreshStatsBtn');

    try {
      if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'refreshing...';
      }

      const res = await fetch(`${API_BASE}/${currentShortCode}/stats`);
      const json = await res.json();

      if (!res.ok) {
        showError(json.message || 'Failed to fetch latest stats.');
        return;
      }

      const clickCountValue = document.getElementById('clickCountValue');
      if (clickCountValue) {
        clickCountValue.textContent = json.data.clickCount;
      }

      statCreated.textContent = `· created ${formatDate(json.data.createdAt)}`;
    } catch {
      showError('Failed to fetch latest stats.');
    } finally {
      if (refreshBtn) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'refresh stats';
      }
    }
  }

  function showError(msg) {
    errorMsg.textContent = `⚠ ${msg}`;
    errorMsg.classList.add('visible');
  }

  function clearState() {
    currentShortCode = null;
    errorMsg.classList.remove('visible');
    result.classList.remove('visible');
    statsStrip.classList.remove('visible');
    statClicks.textContent = '';
    statCreated.textContent = '';
    const existingRefreshBtn = document.getElementById('refreshStatsBtn');
    if (existingRefreshBtn) existingRefreshBtn.remove();
    copyBtn.textContent = 'copy';
    copyBtn.classList.remove('copied');
  }

  function setLoading(loading) {
    shortenBtn.disabled = loading;
    shortenBtn.innerHTML = loading
      ? '<span class="spinner"></span>shortening…'
      : 'Shorten';
  }

  function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
