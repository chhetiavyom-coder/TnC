import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

// Interactive document inspector clauses
const INSPECTOR_CLAUSES = [
  {
    id: 'ai_training',
    phrase: 'generative learning machines and internal model training arrays',
    label: 'Generative Exploitation',
    severity: 'critical',
    penalty: '30 PTS',
    desc: 'Grants the platform an unrestricted, perpetual license to ingest your personal uploads, private chats, and creative drafts to train proprietary AI neural networks without royalties or compensation.'
  },
  {
    id: 'arbitration_waiver',
    phrase: 'waives all rights to participate in class-action lawsuits or jury trials',
    label: 'Class-Action Strip',
    severity: 'danger',
    penalty: '15 PTS',
    desc: 'Strips away your constitutional right to sue the platform in court. Forces all legal disputes into private, costly individual arbitrations overseen by platform-appointed firms.'
  },
  {
    id: 'background_telemetry',
    phrase: 'injected background beacons to track cross-site telemetry behaviors',
    label: 'Silent Telemetry Scrape',
    severity: 'warning',
    penalty: '20 PTS',
    desc: 'Executes non-consensual trackers that observe and compile your actions across other websites, building a lucrative commercial profile that is sold directly to advertising clearinghouses.'
  },
  {
    id: 'indefinite_remnants',
    phrase: 'aggregated analytical log remnants are preserved in index files indefinitely',
    label: 'Indefinite Data Remnants',
    severity: 'warning',
    penalty: '10 PTS',
    desc: 'Deleting your account does not purge your data. The platform retains compiled behavioral vectors, metadata patterns, and indexing traces in active databases forever.'
  }
];

// Interactive comparison timelines
const TIMELINE_COMPARISONS = [
  {
    category: 'AI & Data Licensing',
    label2024: '2024 Terms (Safe)',
    desc2024: '“Your files and uploads remain yours. We only index metadata strictly to provide display functionality on your active dashboard.”',
    label2026: '2026 Terms (Critical Risk)',
    desc2026: '“You grant us a perpetual, worldwide, sub-licensable license to utilize, analyze, and train proprietary machine learning algorithms on all uploads.”'
  },
  {
    category: 'Privacy & Deletion',
    label2024: '2024 Terms (Safe)',
    desc2024: '“If you close your account, all associated uploads, tracking logs, and analytical signatures are fully purged from all storage within 30 days.”',
    label2026: '2026 Terms (Warning)',
    desc2026: '“Account termination closes your profile. However, compiled behavioral vectors and system telemetry metrics are retained in indexing blocks indefinitely.”'
  },
  {
    category: 'Legal Recourse',
    label2024: '2024 Terms (Safe)',
    desc2024: '“Any legal dispute can be filed in small claims courts or resolved via normal civil courts in your local jurisdiction.”',
    label2026: '2026 Terms (High Risk)',
    desc2026: '“You agree to resolve all grievances exclusively through mandatory individual arbitration, waiving all rights to class-action litigation.”'
  }
];

// Data Detective pathways
const DATA_PATHWAYS = [
  {
    type: 'Behavioral Scrapes',
    source: 'Cross-Site Actions',
    destinations: 'Facebook Pixel, Meta Ads, TikTok Telemetry',
    risk: 'Retargeting Profiling'
  },
  {
    type: 'Identity Telemetry',
    source: 'Device & IP Metadata',
    destinations: 'Acxiom Data Clearing, LiveRamp Profiles',
    risk: 'Broker Syndicate Selling'
  },
  {
    type: 'Upload Ingestion',
    source: 'Private Document Feeds',
    destinations: 'Proprietary LLM Partner training silos',
    risk: 'Algorithmic Exploitation'
  }
];

// Properties for 10 falling liquid gold orbs
const ORB_PROPERTIES = [
  { size: 28, delay: 0.0, duration: 0.6, xPct: 25, wobbleAmp: 25, wobbleSpd: 4 },
  { size: 18, delay: 0.1, duration: 0.5, xPct: 40, wobbleAmp: 15, wobbleSpd: 6 },
  { size: 36, delay: 0.05, duration: 0.7, xPct: 55, wobbleAmp: 35, wobbleSpd: 3 },
  { size: 22, delay: 0.2, duration: 0.5, xPct: 70, wobbleAmp: 20, wobbleSpd: 5 },
  { size: 32, delay: 0.15, duration: 0.65, xPct: 35, wobbleAmp: 30, wobbleSpd: 3.5 },
  { size: 16, delay: 0.25, duration: 0.45, xPct: 60, wobbleAmp: 12, wobbleSpd: 7 },
  { size: 26, delay: 0.08, duration: 0.55, xPct: 48, wobbleAmp: 22, wobbleSpd: 4.5 },
  { size: 30, delay: 0.22, duration: 0.6, xPct: 65, wobbleAmp: 28, wobbleSpd: 4 },
  { size: 20, delay: 0.12, duration: 0.5, xPct: 30, wobbleAmp: 18, wobbleSpd: 5.5 },
  { size: 24, delay: 0.04, duration: 0.58, xPct: 75, wobbleAmp: 24, wobbleSpd: 4.2 },
];

export default function Home() {
  const navigate = useNavigate();
  const orbsRef = useRef([]);
  const [activeInspectorId, setActiveInspectorId] = useState('ai_training');
  const [activeTimelineYear, setActiveTimelineYear] = useState('2026');
  const [inputUrl, setInputUrl] = useState('');

  // Scroll reveal intersections
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active-view');
          }
        });
      },
      { threshold: 0.02 } /* Immediate sliding reveal when entering viewport */
    );

    const elements = document.querySelectorAll('.cinematic-sec');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // Falling 3D-Shaded Liquid Gold Orbs Scroll storytelling engine
  useEffect(() => {
    const scrollContainer = document.querySelector('.main-content-wrapper');
    if (!scrollContainer) return;

    let cachedPositions = [];

    const cachePositions = () => {
      const sections = document.querySelectorAll('.cinematic-sec');
      const placeholders = document.querySelectorAll('.sec-bg-placeholder');
      const containerRect = document.querySelector('.cinematic-home')?.getBoundingClientRect();
      const containerTop = containerRect ? containerRect.top + scrollContainer.scrollTop : 0;

      cachedPositions = Array.from(sections).map((sec, idx) => {
        const ph = placeholders[idx];
        if (!sec || !ph) return null;

        const secRect = sec.getBoundingClientRect();
        const phRect = ph.getBoundingClientRect();

        const absoluteSecTop = secRect.top + scrollContainer.scrollTop - containerTop;
        const absolutePhTop = phRect.top + scrollContainer.scrollTop - containerTop;
        const absolutePhLeft = phRect.left - (containerRect?.left || 0);

        return {
          center: absoluteSecTop + sec.offsetHeight / 2,
          rect: {
            top: absolutePhTop,
            left: absolutePhLeft,
            width: ph.offsetWidth,
            height: ph.offsetHeight,
          }
        };
      }).filter(Boolean);
    };

    // Initialize layout measurements after DOM settling
    const initTimeout = setTimeout(() => {
      cachePositions();
      handleScroll();
    }, 150);

    const handleScroll = () => {
      if (cachedPositions.length === 0) return;

      const scrollTop = scrollContainer.scrollTop;
      const viewportHeight = scrollContainer.clientHeight;
      const viewportCenter = scrollTop + viewportHeight / 2;

      let activeIdx = 0;
      let nextIdx = 1;
      let progress = 0;

      const centers = cachedPositions.map(c => c.center);
      const lastIdx = centers.length - 1;

      if (viewportCenter < centers[0]) {
        activeIdx = 0;
        nextIdx = 0;
        progress = 0;
      } else if (viewportCenter >= centers[lastIdx]) {
        activeIdx = lastIdx;
        nextIdx = lastIdx;
        progress = 0;
      } else {
        for (let i = 0; i < lastIdx; i++) {
          if (viewportCenter >= centers[i] && viewportCenter < centers[i + 1]) {
            activeIdx = i;
            nextIdx = i + 1;
            progress = (viewportCenter - centers[i]) / (centers[i + 1] - centers[i]);
            break;
          }
        }
      }

      const currentSec = cachedPositions[activeIdx];
      const nextSec = cachedPositions[nextIdx];

      if (!currentSec || !nextSec) return;

      const rectI = currentSec.rect;
      const rectNext = nextSec.rect;

      const lerp = (start, end, amt) => (1 - amt) * start + amt * end;
      const bgElements = document.querySelectorAll('.section-actual-bg');

      // Animate background division and unravelling
      for (let i = 0; i < bgElements.length; i++) {
        const bgEl = bgElements[i];
        if (!bgEl) continue;

        // Ensure direct control without CSS transitions lagging
        bgEl.style.transition = 'none';

        if (activeIdx === nextIdx) {
          if (i === activeIdx) {
            bgEl.style.opacity = '1';
            bgEl.style.borderRadius = '24px';
            bgEl.style.transform = 'scale(1) translateY(0px)';
          } else {
            bgEl.style.opacity = '0';
            bgEl.style.borderRadius = '120px';
            bgEl.style.transform = 'scale(0.15) translateY(0px)';
          }
          continue;
        }

        if (i === activeIdx) {
          // Leaving the active section background -> wraps/divides into balls
          const easeProgress = progress * progress;
          const scale = 1 - easeProgress * 0.85; // Shrink down to 15%
          const borderRadius = 24 + easeProgress * 96; // Morph 24px to 120px (circle)
          const translateY = easeProgress * 80; // Slide downwards in direction of fall
          const opacity = Math.max(0, 1 - easeProgress);

          bgEl.style.opacity = `${opacity}`;
          bgEl.style.borderRadius = `${borderRadius}px`;
          bgEl.style.transform = `scale(${scale}) translateY(${translateY}px)`;
        } else if (i === nextIdx) {
          // Entering the next section background -> unrolls/spreads from balls
          // Delayed unrolling until progress is 0.3 (orbs have descended partially)
          const tNext = Math.max(0, (progress - 0.3) / 0.7);
          const easeNext = Math.sin(tNext * Math.PI / 2); // Smooth deceleration

          const scaleNext = 0.15 + easeNext * 0.85; // Grow from 15% to 100%
          const borderRadiusNext = 120 - easeNext * 96; // Morph 120px circle to 24px rectangle
          const translateYNext = (easeNext - 1) * 80; // Slide down into resting position
          const opacityNext = easeNext;

          bgEl.style.opacity = `${opacityNext}`;
          bgEl.style.borderRadius = `${borderRadiusNext}px`;
          bgEl.style.transform = `scale(${scaleNext}) translateY(${translateYNext}px)`;
        } else {
          // Inactive backgrounds -> fully collapsed and hidden
          bgEl.style.opacity = '0';
          bgEl.style.borderRadius = '120px';
          bgEl.style.transform = 'scale(0.15) translateY(0px)';
        }
      }

      // Animate each of the 10 liquid gold orbs
      for (let j = 0; j < 10; j++) {
        const orbEl = orbsRef.current[j];
        if (!orbEl) continue;

        if (activeIdx === nextIdx) {
          orbEl.style.opacity = 0;
          continue;
        }

        const prop = ORB_PROPERTIES[j];
        const t = Math.max(0, Math.min(1, (progress - prop.delay) / prop.duration));

        // Gravity-accelerated quadratic easing (starts slow, accelerates downwards)
        const tCurve = t * t;

        // Background centers
        const centerX = rectI.left + rectI.width / 2;
        const centerY = rectI.top + rectI.height / 2;
        const nextCenterX = rectNext.left + rectNext.width / 2;
        const nextCenterY = rectNext.top + rectNext.height / 2;

        // Start position (bound to the contracted background size at delay)
        const scaleAtStart = 1 - prop.delay * 0.85;
        const startYTranslate = prop.delay * 80;
        const startX = lerp(centerX, rectI.left + rectI.width * (prop.xPct / 100), scaleAtStart);
        const startY = lerp(centerY, rectI.top + rectI.height - 20, scaleAtStart) + startYTranslate;

        // End position (bound to the next background size at landing)
        const landingProgress = Math.min(1, prop.delay + prop.duration);
        const tNextAtLanding = Math.max(0, (landingProgress - 0.3) / 0.7);
        const easeNextAtLanding = Math.sin(tNextAtLanding * Math.PI / 2);
        const endYTranslate = (easeNextAtLanding - 1) * 80;
        const endX = lerp(nextCenterX, rectNext.left + rectNext.width * (prop.xPct / 100), easeNextAtLanding);
        const endY = lerp(nextCenterY, rectNext.top + 20, easeNextAtLanding) + endYTranslate;

        // Interpolate position across panels
        const topY = lerp(startY, endY, tCurve);
        const wobble = Math.sin(t * Math.PI * prop.wobbleSpd) * prop.wobbleAmp;
        const leftX = lerp(startX, endX, t) + wobble;

        // Fade in at start and fade out at the end via smooth sine curve
        const opacity = Math.sin(t * Math.PI);

        // Enhanced fluid velocity squash & stretch
        const scaleY = 1 + Math.sin(t * Math.PI) * 0.22;
        const scaleX = 1 - Math.sin(t * Math.PI) * 0.12;

        orbEl.style.width = `${prop.size}px`;
        orbEl.style.height = `${prop.size}px`;
        orbEl.style.top = `${topY}px`;
        orbEl.style.left = `${leftX}px`;
        orbEl.style.opacity = opacity;
        orbEl.style.transform = `scale3d(${scaleX}, ${scaleY}, 1)`;
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', cachePositions, { passive: true });

    return () => {
      clearTimeout(initTimeout);
      scrollContainer.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', cachePositions);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      navigate('/analyzer', { state: { url: inputUrl.trim() } });
    }
  };

  const selectedInspector = INSPECTOR_CLAUSES.find(c => c.id === activeInspectorId) || INSPECTOR_CLAUSES[0];

  return (
    <div className="cinematic-home">
      
      {/* Cinematic Ambient Glow Background Orbs */}
      <div className="cinematic-ambient-orb-1"></div>
      <div className="cinematic-ambient-orb-2"></div>
      <div className="cinematic-ambient-orb-3"></div>

      {/* Floating 3D-Shaded Liquid Gold Orbs */}
      <div className="falling-orbs-container">
        {[...Array(10)].map((_, i) => (
          <div 
            key={i} 
            className="falling-gold-orb" 
            ref={el => orbsRef.current[i] = el} 
          />
        ))}
      </div>

      {/* ───────────────── THE HERO AREA ───────────────── */}
      <section className="cinematic-sec sec-hero active-view">
        <div className="sec-bg-placeholder" />
        <div className="section-actual-bg" />
        <div className="hero-content-wrapper">
          <span className="mono-sub-badge">KNOWCLAUSE PLATFORM</span>
          <h1 className="hero-massive-heading">
            Stop clicking <em>"I Agree"</em> <br />
            without reading first.
          </h1>
          <p className="hero-sub-paragraph">
            Every day we accept digital agreements containing dangerous terms, hidden trackers, and data brokerage consents. KnowClause instantly decodes dense legal documents using specialized AI models.
          </p>

          {/* Integrated Sleek URL Paste Form */}
          <form onSubmit={handleSearchSubmit} className="hero-search-wrapper">
            <div className="search-glow-container">
              <span className="search-prefix">www.</span>
              <input 
                type="text" 
                className="hero-search-input" 
                placeholder="website of interest to decode (e.g. google.com)"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
              />
              <button type="submit" className="hero-search-btn">
                Decode Terms →
              </button>
            </div>
          </form>
          
          <div className="hero-action-row">
            <button className="gold-action-btn-massive" onClick={() => navigate('/tncs')}>
              Learn about T&Cs
            </button>
          </div>
        </div>
      </section>

      {/* ───────────────── THE SILENT WALL OF TEXT ───────────────── */}
      <section className="cinematic-sec sec-fluid-editorial">
        <div className="sec-bg-placeholder" />
        <div className="section-actual-bg" />
        <div className="editorial-text-center">
          <span className="mono-sub-badge">THE AGREEMENT PARADOX</span>
          <h2 className="editorial-massive-subheader">
            A silent contract, <br />
            agreed in a fraction of a second.
          </h2>
          <p className="editorial-subtext-wide">
            The average terms of service contains more words than Shakespeare's *Macbeth*. 97% of consumers click "I Agree" in under 2 seconds without reviewing a single clause. We compile and track these changes so you don't have to read the fine print blind.
          </p>
        </div>

        {/* Ambient Blurred Scrolling Backdrop Effect */}
        <div className="blurred-scroller-box">
          <div className="scroller-content-mask">
            <div className="scrolling-legalese-lines">
              <p>We reserve ownership rights for telemetry logs and share individual profiles with advertising partners. Accounts can be deleted via settings, but historical analytical indexes are preserved indefinitely.</p>
              <p>You waive all rights to a jury trial or to participate in class-action litigation. Individual arbitration is mandatory. Disputes can be brought in small claims courts or resolved via normal civil courts in your local jurisdiction.</p>
              <p>Third-party tracking scripts execute on page-load. You grant us a perpetual, worldwide, sub-licensable license to utilize, analyze, and train proprietary machine learning algorithms on all uploads.</p>
              <p>Your telemetry registers cookies. We compile behavioral profiles using background telemetry beacons. We reserve database ownership rights for telemetry logs and share individual profiles with advertising partners.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── INTERACTIVE TERMS INSPECTOR ───────────────── */}
      <section className="cinematic-sec sec-fluid-inspector">
        <div className="sec-bg-placeholder" />
        <div className="section-actual-bg" />
        <div className="document-flow-container">
          <div className="flow-text-header">
            <span className="mono-sub-badge">LIVE PARSER DEMO</span>
            <h2 className="editorial-massive-subheader">Interactive Terms Inspector</h2>
            <p className="editorial-subtext-wide">
              Click on the highlighted phrases in the legal document below to witness how KnowClause instantly isolates risks and decodes heavy legalese into plain, actionable english.
            </p>
          </div>

          <div className="inspector-interactive-feed">
            {/* The Document Snippet */}
            <div className="inspector-document-card">
              <div className="doc-card-header">
                <span className="dot red"></span>
                <span className="dot gold"></span>
                <span className="dot green"></span>
                <span className="doc-title-filename">sample_service_agreement.pdf</span>
              </div>
              <div className="doc-card-body">
                <p>
                  By checking the "I Agree" checkbox, you acknowledge and consent to our data collection metrics. We utilize 
                  <span 
                    className={`highlighted-phrase warn ${activeInspectorId === 'background_telemetry' ? 'active' : ''}`}
                    onClick={() => setActiveInspectorId('background_telemetry')}
                  >
                    {" "}injected background beacons to track cross-site telemetry behaviors{" "}
                  </span> 
                  to streamline behavioral experiences. 
                </p>
                <p>
                  Furthermore, any media uploads, chats, or files are processed through our cloud servers. You grant us an absolute, royalty-free license to feed inputs directly into 
                  <span 
                    className={`highlighted-phrase danger ${activeInspectorId === 'ai_training' ? 'active' : ''}`}
                    onClick={() => setActiveInspectorId('ai_training')}
                  >
                    {" "}generative learning machines and internal model training arrays{" "}
                  </span> 
                  for performance enhancements.
                </p>
                <p>
                  Upon account termination, you may request deletion of active registration vectors. However, 
                  <span 
                    className={`highlighted-phrase warn ${activeInspectorId === 'indefinite_remnants' ? 'active' : ''}`}
                    onClick={() => setActiveInspectorId('indefinite_remnants')}
                  >
                    {" "}aggregated analytical log remnants are preserved in index files indefinitely{" "}
                  </span> 
                  for record integrity.
                </p>
                <p>
                  Lastly, any legal grievances arising under this charter are governed by binding private arbitration. The end-user 
                  <span 
                    className={`highlighted-phrase critical ${activeInspectorId === 'arbitration_waiver' ? 'active' : ''}`}
                    onClick={() => setActiveInspectorId('arbitration_waiver')}
                  >
                    {" "}waives all rights to participate in class-action lawsuits or jury trials{" "}
                  </span> 
                  unconditionally.
                </p>
              </div>
            </div>

            {/* The Floating Explanation Card */}
            <div className={`inspector-explanation-card ${selectedInspector.severity}`}>
              <div className="explanation-header-row">
                <span className="severity-badge">{selectedInspector.severity.toUpperCase()} RISK</span>
                <span className="penalty-badge">-{selectedInspector.penalty}</span>
              </div>
              <h3 className="explanation-label-title">{selectedInspector.label}</h3>
              <p className="explanation-text-body">{selectedInspector.desc}</p>
              
              <div className="explanation-snippet-indicator">
                <span className="mono-sub-badge">DECODED SENTENCE</span>
                <p className="italicized-snippet">"{selectedInspector.phrase}"</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── THE T&C EVOLUTION TIMELINE ───────────────── */}
      <section className="cinematic-sec sec-timeline-stream">
        <div className="sec-bg-placeholder" />
        <div className="section-actual-bg" />
        <div className="document-flow-container">
          <div className="flow-text-header">
            <span className="mono-sub-badge">VERSION TRACING</span>
            <h2 className="editorial-massive-subheader">How Terms Change Over Time</h2>
            <p className="editorial-subtext-wide">
              Companies sneak critical clauses into their agreements via silent updates. Drag or toggle the active year below to see how standard, user-friendly clauses silently mutated into severe privacy liabilities.
            </p>
          </div>

          {/* Timeline Switcher Slider */}
          <div className="timeline-year-slider-row">
            <button 
              className={`timeline-year-btn ${activeTimelineYear === '2024' ? 'active' : ''}`}
              onClick={() => setActiveTimelineYear('2024')}
            >
              2024 Policy (Safe)
            </button>
            <span className="timeline-connecting-dash">──────</span>
            <button 
              className={`timeline-year-btn active-gold ${activeTimelineYear === '2026' ? 'active' : ''}`}
              onClick={() => setActiveTimelineYear('2026')}
            >
              2026 Policy (Current)
            </button>
          </div>

          {/* Timeline Content Cards Feed */}
          <div className="timeline-cards-feed">
            {TIMELINE_COMPARISONS.map((comp, idx) => (
              <div key={idx} className="timeline-comparison-block">
                <span className="category-tag">{comp.category}</span>
                
                <div className="timeline-card-double-pane">
                  {activeTimelineYear === '2024' ? (
                    <div className="individual-clause-pane safe">
                      <div className="pane-title-indicator">
                        <span className="badge green-bg">SAFE</span>
                        <h4>{comp.label2024}</h4>
                      </div>
                      <p>{comp.desc2024}</p>
                    </div>
                  ) : (
                    <div className="individual-clause-pane risk">
                      <div className="pane-title-indicator">
                        <span className="badge red-bg">RISK DEGRADED</span>
                        <h4>{comp.label2026}</h4>
                      </div>
                      <p>{comp.desc2026}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="timeline-call-to-action">
            <button className="gold-action-btn-massive" onClick={() => navigate('/compare')}>
              Compare Other Agreements Now →
            </button>
          </div>
        </div>
      </section>

      {/* ───────────────── DATA DETECTIVE PATHWAYS ───────────────── */}
      <section className="cinematic-sec sec-detective-flow">
        <div className="sec-bg-placeholder" />
        <div className="section-actual-bg" />
        <div className="document-flow-container">
          <div className="flow-text-header">
            <span className="mono-sub-badge">DATA SHIELD TELEMETRY</span>
            <h2 className="editorial-massive-subheader">Data Detective Pathways</h2>
            <p className="editorial-subtext-wide">
              Once you click "I Agree", your telemetry and uploaded content are systematically mapped and integrated into brokers and advertising profiles. See exactly how your data travels.
            </p>
          </div>

          <div className="detective-flow-grid">
            {DATA_PATHWAYS.map((path, idx) => (
              <div key={idx} className="detective-pathway-card">
                <div className="card-header-icon-row">
                  <span className="path-icon-holder">🔍</span>
                  <span className="risk-indicator-text">{path.risk}</span>
                </div>
                <h3 className="path-data-type">{path.type}</h3>
                
                <div className="pathway-details">
                  <div className="detail-line">
                    <span className="lbl">Origin:</span>
                    <span className="val">{path.source}</span>
                  </div>
                  <div className="detail-line">
                    <span className="lbl">Shared With:</span>
                    <span className="val highlighted">{path.destinations}</span>
                  </div>
                </div>

                {/* Pulsing micro-animated visual connection line */}
                <div className="animated-pathway-connection">
                  <div className="connection-bullet"></div>
                </div>
              </div>
            ))}
          </div>

          <div className="timeline-call-to-action" style={{ marginTop: '54px' }}>
            <button className="gold-action-btn-massive" onClick={() => navigate('/tracker')}>
              Explore Tracker Shield →
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
