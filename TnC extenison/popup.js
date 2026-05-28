// Helper to safely format hostname
function getDisplayHostname(urlStr) {
  try {
    const urlObj = new URL(urlStr);
    return urlObj.hostname;
  } catch (e) {
    return urlStr;
  }
}

// Render dynamic results with holographic score SVG and expandable accordions
function renderResults(data) {
  const risks = data.risks || [];
  
  // Robust Risk Counting & Fallback Calculations
  let hi = 0;
  let me = 0;
  if (data["Risk Score"]) {
    hi = data["Risk Score"].high || 0;
    me = data["Risk Score"].medium || 0;
  } else {
    hi = risks.filter(r => r.severity === 'high').length;
    me = risks.filter(r => r.severity === 'medium').length;
  }
  const safe = Math.max(0, 100 - hi - me);
  const lo = risks.filter(r => r.severity === 'low').length;

  // Render Stats & Metric Values
  document.getElementById('summary-text').textContent = data.summary || "No document summary available.";
  document.getElementById('stat-hi').textContent = hi;
  document.getElementById('stat-me').textContent = me;
  document.getElementById('stat-lo').textContent = lo;
  document.getElementById('stat-score').textContent = safe;
  document.getElementById('dial-score').textContent = safe;
  document.getElementById('clause-count').textContent = risks.length;

  // Render dynamic SVG Safety Dial Graph
  const safeRing = document.getElementById('ring-safe');
  const mediumRing = document.getElementById('ring-medium');
  const highRing = document.getElementById('ring-high');

  // SVG Circumference for radius=90 is exactly 565.48
  const C = 565.48;
  const safeDash = (safe / 100) * C;
  const medDash = (me / 100) * C;
  const hiDash = (hi / 100) * C;

  safeRing.style.strokeDasharray = `${safeDash} ${C}`;
  safeRing.style.strokeDashoffset = `0`;

  mediumRing.style.strokeDasharray = `${medDash} ${C}`;
  mediumRing.style.strokeDashoffset = `${-safeDash}`;

  highRing.style.strokeDasharray = `${hiDash} ${C}`;
  highRing.style.strokeDashoffset = `${-(safeDash + medDash)}`;

  // Configuration for severity elements
  const SEV_CONFIG = {
    high: { label: 'High Risk', icon: '◆', cssClass: 'high' },
    medium: { label: 'Medium Risk', icon: '◈', cssClass: 'medium' },
    low: { label: 'Low Risk', icon: '◎', cssClass: 'low' }
  };

  // Render Collapsible Accordion Risk Cards
  const list = document.getElementById('risk-list');
  list.innerHTML = '';

  if (risks.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.style.fontFamily = 'JetBrains Mono, monospace';
    emptyMsg.style.fontSize = '12px';
    emptyMsg.style.color = 'var(--tm)';
    emptyMsg.style.textAlign = 'center';
    emptyMsg.style.padding = '16px';
    emptyMsg.textContent = '🎉 No risks identified! Perfect score.';
    list.appendChild(emptyMsg);
  } else {
    risks.forEach(function(r) {
      const sev = r.severity || 'low';
      const conf = SEV_CONFIG[sev] || SEV_CONFIG.low;

      const card = document.createElement('div');
      card.className = `rcard`;
      card.style.borderLeftColor = `var(--${conf.cssClass})`;

      // Header Button
      const header = document.createElement('button');
      header.className = 'rheader';

      // Severity Icon
      const iconSpan = document.createElement('span');
      iconSpan.className = 'ricon';
      iconSpan.style.color = `var(--${conf.cssClass})`;
      iconSpan.textContent = conf.icon;

      // Clause Title
      const clauseSpan = document.createElement('span');
      clauseSpan.className = 'rclause';
      clauseSpan.textContent = r.clause;

      // Severity Badge
      const badgeSpan = document.createElement('span');
      badgeSpan.className = `rbadge`;
      badgeSpan.style.color = `var(--${conf.cssClass})`;
      badgeSpan.style.background = `var(--${conf.cssClass}bg)`;
      badgeSpan.textContent = conf.label;

      // Chevron
      const chevSpan = document.createElement('span');
      chevSpan.className = 'chev';
      chevSpan.textContent = '›';

      header.appendChild(iconSpan);
      header.appendChild(clauseSpan);
      header.appendChild(badgeSpan);
      header.appendChild(chevSpan);

      // Collapsible Content Block
      const body = document.createElement('div');
      body.className = 'rbody';

      const reason = document.createElement('p');
      reason.className = 'rreason';
      reason.textContent = r.reason || "No detail explanation provided.";
      body.appendChild(reason);

      card.appendChild(header);
      card.appendChild(body);
      list.appendChild(card);

      // Event listener for slide toggling
      header.addEventListener('click', function() {
        const isOpen = chevSpan.classList.contains('open');
        
        // Toggle chevron rotation
        chevSpan.classList.toggle('open', !isOpen);
        
        // Toggle content section display
        body.style.display = isOpen ? 'none' : 'block';
      });
    });
  }

  // Hide loader and display updated results
  document.getElementById('loading').style.display = 'none';
  document.getElementById('results').style.display = 'flex';
}

// Core script execution on DOM mounting
document.addEventListener('DOMContentLoaded', async function () {
  const themeBtn = document.getElementById('theme-toggle-btn');
  const btn = document.getElementById('btn');
  const loading = document.getElementById('loading');
  const loadingTxt = document.getElementById('loading-txt');
  const errBox = document.getElementById('err-box');
  const results = document.getElementById('results');
  const siteUrlText = document.getElementById('site-url');
  const sslBadge = document.getElementById('ssl-badge');

  // ── THEME LOADING & SWITCHER ──
  const savedTheme = localStorage.getItem('theme') || 
                     (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.body.className = savedTheme;
  themeBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

  themeBtn.addEventListener('click', function () {
    const isDark = document.body.classList.toggle('dark');
    document.body.classList.toggle('light', !isDark);
    themeBtn.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  // ── INITIAL LOAD: OBTAIN SITE DETAILS ──
  let activeTabUrl = '';
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs && tabs[0]) {
      activeTabUrl = tabs[0].url;
      const hostname = getDisplayHostname(activeTabUrl);
      siteUrlText.textContent = hostname;

      // Verify SSL state
      const isSecured = activeTabUrl.startsWith('https://');
      sslBadge.textContent = isSecured ? 'HTTPS' : 'UNSECURE';
      sslBadge.style.color = isSecured ? 'var(--lo)' : 'var(--hi)';
      sslBadge.style.background = isSecured ? 'var(--lobg)' : 'var(--hibg)';
      sslBadge.style.borderColor = isSecured ? 'rgba(58,184,176,0.3)' : 'rgba(232,80,58,0.3)';
    } else {
      siteUrlText.textContent = 'Chrome page';
    }
  } catch (err) {
    siteUrlText.textContent = 'Extension context';
  }

  // ── ANALYZE INVOCATION ──
  btn.addEventListener('click', async function () {
    btn.style.display = 'none';
    loading.style.display = 'flex';
    errBox.style.display = 'none';
    results.style.display = 'none';

    // Micro-phased scanning loader texts to feel dynamic and deep
    const loadersFeed = [
      "Connecting to KnowClause...",
      "Analyzing document headers...",
      "Decoding clauses...",
      "Scanning legal declarations...",
      "Calculating risk score dials...",
      "Finishing AI breakdown..."
    ];
    let step = 0;
    const loadTimer = setInterval(() => {
      if (step < loadersFeed.length) {
        loadingTxt.innerHTML = `${loadersFeed[step]}<span class="caret"></span>`;
        step++;
      }
    }, 900);

    try {
      if (!activeTabUrl || activeTabUrl.startsWith('chrome://') || activeTabUrl.startsWith('chrome-extension://')) {
        throw new Error("Cannot analyze system page. Navigate to any website first!");
      }

      const res = await fetch('http://localhost:8989/TandCs/checkT&Cs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ URL: activeTabUrl })
      });

      clearInterval(loadTimer);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Server status: ${res.status}`);
      }

      const data = await res.json();
      renderResults(data);

    } catch (err) {
      clearInterval(loadTimer);
      loading.style.display = 'none';
      
      const errorMsgText = err.message || 'Server connection failed. Is the Backend running?';
      document.getElementById('err-txt').textContent = errorMsgText;
      
      errBox.style.display = 'flex';
      btn.style.display = 'flex';
    }
  });
});