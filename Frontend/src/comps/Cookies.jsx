import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './InfoPage.css'

const TYPES = [
  { name: 'Session Cookies',          color: 'var(--lo)', desc: 'Temporary — deleted when you close your browser. Used for login sessions. Generally safe.' },
  { name: 'Persistent Cookies',       color: 'var(--me)', desc: 'Stored for days to years. Used for preferences, tracking, and targeted ads.' },
  { name: 'First-Party Cookies',      color: 'var(--lo)', desc: "Set by the website you're visiting. Generally necessary for functionality." },
  { name: 'Third-Party Cookies',      color: 'var(--hi)', desc: 'Set by external ad networks. Primary tool for cross-site surveillance.' },
  { name: 'Supercookies / Evercookies', color: 'var(--hi)', desc: 'Extremely persistent — survive clearing by using multiple storage mechanisms.' },
]

const DANGERS = [
  { label: 'Cross-Site Tracking',   desc: "Third-party cookies follow you across sites, building a profile of your habits — even on sites you've never registered with." },
  { label: 'Session Hijacking',      desc: 'If session cookies are not secured, attackers can steal them to impersonate you and access your accounts.' },
  { label: 'Behavioral Profiling',  desc: 'Ad networks combine data from thousands of sites to infer your age, income, health, and purchase intent.' },
  { label: 'Browser Fingerprinting', desc: 'Even after deleting cookies, fingerprinting can re-identify you using your screen resolution, fonts, and GPU.' },
  { label: 'Zombie Cookies',         desc: 'Some cookies resurrect themselves after deletion using backup storage like localStorage or ETags.' },
]

export default function Cookies() {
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
      <div className="info-tag">Tracking & Privacy</div>
      <h1 className="info-title">Cookies & <em>How They Track You</em></h1>
      <p className="info-sub">The small files websites store on your device — and why they're a major privacy concern.</p>

      {/* Unified top spiral binding coil */}
      <div className="notebook-binder-rings">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="binder-ring"></div>
        ))}
      </div>

      {/* Page 1 */}
      <div className="info-card" style={{ zIndex: 5 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>What Are Cookies?</h2>
        </div>
        <p>Cookies are small text files that websites store on your device. They were originally invented to maintain state — remembering you're logged in or what's in your cart.</p>
        <p>Today, cookies have evolved into the primary infrastructure for the global advertising economy, enabling companies to track your behavior across millions of websites.</p>
      </div>

      {/* Page 2 */}
      <div className="info-card" style={{ zIndex: 4 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>Types of Cookies</h2>
        </div>
        <div className="warn-list">
          {TYPES.map(t => (
            <div className="warn-item" key={t.name} style={{ borderLeftColor: t.color }}>
              <span className="warn-label" style={{ color: t.color }}>{t.name}</span>
              <span className="warn-desc">{t.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Page 3 */}
      <div className="info-card" style={{ zIndex: 3 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>How Cookies Can Be Dangerous</h2>
        </div>
        <div className="warn-list">
          {DANGERS.map((d, i) => (
            <div className="warn-item" key={d.label}>
              <span className="tip-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <span className="warn-label">{d.label}</span>
                <span className="warn-desc">{d.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Page 4 */}
      <div className="info-card" style={{ zIndex: 2 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>The Cookie Banner Trap</h2>
        </div>
        <p>GDPR requires websites to get consent before setting non-essential cookies. But most banners are designed to manipulate you into accepting:</p>
        <ul className="info-list">
          <li>"Accept All" is a big colorful button — "Reject All" is buried in settings</li>
          <li>Rejecting requires navigating 3–5 extra menus</li>
          <li>Consent is pre-ticked for all tracking categories</li>
          <li>Vague language obscures exactly what you're agreeing to</li>
        </ul>
        <p style={{ marginTop: '14px' }}>This is called a <strong>dark pattern</strong> — UX designed to override your intentions.</p>
      </div>

      {/* Page 5 (CTA) */}
      <div className="info-cta" style={{ zIndex: 1 }}>
        {renderPunchHoles()}
        <p>Wondering what a site's cookie policy says?</p>
        <button onClick={() => navigate('/analyzer')}>Analyze it with ClearClause →</button>
      </div>
    </div>
  )
}
