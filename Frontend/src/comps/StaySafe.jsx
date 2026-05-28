import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './InfoPage.css'

const TIPS = [
  ['Use a Privacy-Focused Browser',   'Switch to Firefox or Brave. Both block trackers and third-party cookies by default.'],
  ['Install uBlock Origin',            'The gold standard tracker and ad blocker — free, open-source, and extremely effective.'],
  ['Always Reject Non-Essential Cookies', 'Click "Reject All" on every cookie banner. Never click "Accept All."'],
  ['Scan T&Cs Before Signing Up',     'Use ClearClause to check for high-risk clauses before agreeing to any service.'],
  ['Use Separate Email Addresses',    'Sign up with a dedicated alias to prevent cross-account data linking by brokers.'],
  ['Enable Encrypted DNS',            'Use Cloudflare 1.1.1.1 with DoH to prevent your ISP from logging every domain you visit.'],
  ['Audit App Permissions Quarterly', 'Revoke location, microphone, and contact permissions that apps do not actually need.'],
  ['Exercise Your Legal Rights',      'Under GDPR, CCPA, and similar laws you can request deletion of your data at any time.'],
  ['Be Wary of "Free" Services',      "If you're not paying, your data is often the product. Always check the monetization model."],
  ['Keep Software Updated',           'Many tracking exploits target outdated browsers and plugins. Stay updated to close these vectors.'],
]

const TOOLS = [
  ['uBlock Origin', 'Extension',       'Best-in-class tracker & ad blocker'],
  ['Firefox',       'Browser',         'Privacy-respecting, open-source'],
  ['Brave',         'Browser',         'Chromium with built-in shields'],
  ['SimpleLogin',   'Email Alias',     'Hide your real email from services'],
  ['Bitwarden',     'Password Manager','Open-source, zero-knowledge vault'],
  ['Privacy Badger','Extension',       'Learns & blocks invisible trackers'],
  ['Mullvad VPN',   'VPN',             'No-logs, anonymous payment accepted'],
  ['1.1.1.1 DoH',   'DNS',             "Encrypted DNS by Cloudflare"],
]

const RIGHTS = [
  { flag: 'EU', label: 'GDPR (EU/EEA)',     desc: 'Right to access, delete, portability, and object. Companies must respond within 30 days.' },
  { flag: 'US', label: 'CCPA (California)', desc: 'Right to know, delete, and opt out of sale of personal data. Extended by CPRA in 2023.' },
  { flag: 'BR', label: 'LGPD (Brazil)',     desc: 'Similar to GDPR. Grants data subjects rights over collection, use, and correction of data.' },
  { flag: 'INT', label: 'Other Regions',     desc: 'Check your national or state privacy laws. Many now require explicit cookie consent.' },
]

export default function StaySafe() {
  const navigate = useNavigate()
  const containerRef = useRef(null)

  // High-fidelity page-flip animation driven by the approach of the next card
  useEffect(() => {
    // Reset scroll positions of both the container and window to ensure pristine starting state
    const mainWrapper = document.querySelector('.main-content-wrapper');
    if (mainWrapper) {
      mainWrapper.scrollTo(0, 0);
    }
    window.scrollTo(0, 0);

    const handleScroll = () => {
      if (!containerRef.current) return;
      const cards = containerRef.current.querySelectorAll('.info-card, .info-cta');
      const stickyTop = 120; // Aligns with CSS top: 120px
      
      cards.forEach((card, index) => {
        // If there is a next card, we flip this card as the next card scrolls up to meet it
        if (index < cards.length - 1) {
          const nextCard = cards[index + 1];
          const nextRect = nextCard.getBoundingClientRect();
          const distToSticky = nextRect.top - stickyTop;
          const startFlipDist = 380; // Starts flipping when the next card is within 380px of sticky top
          
          if (distToSticky < startFlipDist) {
            // Calculate progress (0 to 1) as the next card approaches
            const progress = Math.min(Math.max(1 - (distToSticky / startFlipDist), 0), 1);
            
            // 3D Vertical Page Turn transform parameters
            const angle = progress * -120; // flips back and upward around top edge
            const scale = 1 - progress * 0.06; // perspective depth scale down
            const translateY = progress * -160; // vertical lift tension
            const rotateY = progress * -3; // organic hand-turned twist
            const opacity = 1 - progress * 1.5; // fades out completely at ~67% progress
            
            card.style.transform = `rotateX(${angle}deg) translateY(${translateY}px) scale(${scale}) rotateY(${rotateY}deg)`;
            card.style.opacity = Math.max(opacity, 0);
            card.style.pointerEvents = opacity <= 0 ? 'none' : 'auto';
          } else {
            // Completely flat and active when the next page is far down
            card.style.transform = 'rotateX(0deg) translateY(0px) scale(1) rotateY(0deg)';
            card.style.opacity = 1;
            card.style.pointerEvents = 'auto';
          }
        } else {
          // The last page (CTA back cover) scrolls away naturally at the end
          const rect = card.getBoundingClientRect();
          const offset = rect.top - stickyTop;
          
          if (offset < 0) {
            const progress = Math.min(Math.abs(offset) / 400, 1);
            const angle = progress * -120;
            const scale = 1 - progress * 0.06;
            const translateY = progress * -160;
            const opacity = 1 - progress * 1.5;
            
            card.style.transform = `rotateX(${angle}deg) translateY(${translateY}px) scale(${scale})`;
            card.style.opacity = Math.max(opacity, 0);
            card.style.pointerEvents = opacity <= 0 ? 'none' : 'auto';
          } else {
            card.style.transform = 'rotateX(0deg) translateY(0px) scale(1)';
            card.style.opacity = 1;
            card.style.pointerEvents = 'auto';
          }
        }
      });
    };
    
    // Bind scroll listener directly to the scrollable container if found, otherwise window
    const scrollTarget = mainWrapper || window;
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    // Cleanup - reset styling on unmount
    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll);
      if (containerRef.current) {
        const cards = containerRef.current.querySelectorAll('.info-card, .info-cta');
        cards.forEach((card) => {
          card.style.transform = '';
          card.style.opacity = '';
          card.style.pointerEvents = '';
        });
      }
    };
  }, []);

  const renderPunchHoles = () => (
    <div className="notebook-punch-holes">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="punch-hole"></div>
      ))}
    </div>
  );

  return (
    <div ref={containerRef} className="info-page notebook-mode">
      <div className="info-tag">Protection Guide</div>
      <h1 className="info-title">How to <em>Stay Safe Online</em></h1>
      <p className="info-sub">Practical, actionable steps to protect your privacy and understand what you're agreeing to.</p>

      {/* Unified top spiral binding coil */}
      <div className="notebook-binder-rings">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="binder-ring"></div>
        ))}
      </div>

      {/* Page 1 */}
      <div className="info-card" style={{ zIndex: 4 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>10 Rules to Follow</h2>
        </div>
        <div className="tips-list">
          {TIPS.map(([title, body], i) => (
            <div className="tip-item" key={i}>
              <span className="tip-num">{String(i + 1).padStart(2, '0')}</span>
              <p className="tip-text"><strong>{title}.</strong> {body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Page 2 */}
      <div className="info-card" style={{ zIndex: 3 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>Recommended Privacy Tools</h2>
        </div>
        <div className="info-grid">
          {TOOLS.map(([name, cat, desc]) => (
            <div className="info-grid-item" key={name}>
              <span className="grid-label">{name}</span>
              <span className="grid-cat">{cat}</span>
              <span className="grid-desc">{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Page 3 */}
      <div className="info-card" style={{ zIndex: 2 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>Know Your Legal Rights</h2>
        </div>
        <div className="warn-list">
          {RIGHTS.map(r => (
            <div className="warn-item" key={r.label}>
              <span className="region-badge">{r.flag}</span>
              <div>
                <span className="warn-label">{r.label}</span>
                <span className="warn-desc">{r.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Page 4 (CTA) */}
      <div className="info-cta" style={{ zIndex: 1 }}>
        {renderPunchHoles()}
        <p>Your first line of defense is understanding what you agree to.</p>
        <button onClick={() => navigate('/analyzer')}>Start with the Analyzer →</button>
      </div>
    </div>
  )
}
