import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './InfoPage.css'

export default function WhatAreTnCs() {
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
      <div className="info-tag">Knowledge Base</div>
      <h1 className="info-title">Terms & Conditions <em>Explained</em></h1>
      <p className="info-sub">Everything you need to know about the contracts you click through every day.</p>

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
          <h2>What Is a Terms & Conditions Agreement?</h2>
        </div>
        <p>Terms and Conditions (T&Cs), also known as Terms of Service (ToS), are legally binding agreements between a service and its users. When you click "I Agree," you enter a contract — whether you've read it or not.</p>
        <p>These documents outline the rules for using a platform, define the rights and responsibilities of both parties, and crucially, protect the company legally. They are deliberately written in dense legal language to obscure unfavorable clauses.</p>
      </div>

      {/* Page 2 */}
      <div className="info-card" style={{ zIndex: 4 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>How Long Are They?</h2>
        </div>
        <p>Most major platforms have T&Cs that take 30–76 minutes to read in full. Amazon's ToS is over 73,000 words — longer than many novels. It's estimated that if everyone actually read every T&C they agreed to, it would consume over 76 work days per year.</p>
        <p>The sheer length is itself a strategy: most users give up and click "Agree" without reading a single line.</p>
      </div>

      {/* Page 3 */}
      <div className="info-card" style={{ zIndex: 3 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>Common Clauses to Watch</h2>
        </div>
        <div className="info-grid">
          {[
            ['Arbitration Clauses',       'Force you to waive your right to sue in court. Disputes go to private arbitration, often favoring the company.'],
            ['Unilateral Modification',    'Allows the company to change terms at any time, sometimes without notifying you.'],
            ['Data Licensing',             'Grants the company a broad, royalty-free license to use your content — often globally and indefinitely.'],
            ['Limitation of Liability',    'Caps how much the company can be held responsible for if something goes wrong.'],
            ['Auto-Renewal',               'Subscriptions renew automatically unless cancelled within a window you may not know about.'],
            ['Termination Without Notice', 'Allows the platform to delete your account and data without warning or explanation.'],
          ].map(([label, desc]) => (
            <div className="info-grid-item" key={label}>
              <span className="grid-label">{label}</span>
              <span className="grid-desc">{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Page 4 */}
      <div className="info-card" style={{ zIndex: 2 }}>
        {renderPunchHoles()}
        <div className="info-ch">
          <h2>Are They Legally Enforceable?</h2>
        </div>
        <p>In most jurisdictions, T&Cs are enforceable contracts even if you didn't read them. Courts have upheld "clickwrap" agreements. However, some clauses can be struck down if deemed unconscionable or violating consumer protection laws — especially in the EU under GDPR.</p>
      </div>

      {/* Page 5 (CTA) */}
      <div className="info-cta" style={{ zIndex: 1 }}>
        {renderPunchHoles()}
        <p>Ready to check a site's T&Cs?</p>
        <button onClick={() => navigate('/analyzer')}>Use the Analyzer →</button>
      </div>
    </div>
  )
}
