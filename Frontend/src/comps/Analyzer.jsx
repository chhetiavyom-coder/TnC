import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import './Analyzer.css'

const SEV = {
  low: {
    label: 'Low Risk',
    color: 'var(--lo)',
    bg: 'var(--lobg)',
    icon: '◎'
  },
  medium: {
    label: 'Medium Risk',
    color: 'var(--me)',
    bg: 'var(--mebg)',
    icon: '◈'
  },
  high: {
    label: 'High Risk',
    color: 'var(--hi)',
    bg: 'var(--hibg)',
    icon: '◆'
  },
}

function RiskCard({ risk, index, onSelect }) {
  const m = SEV[risk.severity] || SEV.low

  const pinColors = {
    high: '#e8503a',     // Red map tack
    medium: '#d4a843',   // Amber map tack
    low: '#3ab8b0'       // Teal map tack
  }
  const pinColor = pinColors[risk.severity] || '#7878a0'

  const rotations = ['-1.2deg', '1deg', '-2deg', '1.6deg', '-0.8deg', '2.2deg']
  const rotation = rotations[index % rotations.length]

  return (
    <div
      className="rcard evidence-clipping scroll-reveal"
      style={{
        '--rotation': rotation,
        borderLeftColor: m.color,
        transitionDelay: `${index * 0.05}s`,
        cursor: 'pointer'
      }}
      onClick={() => onSelect(risk, index)}
    >
      <div 
        id={`pin-risk-${index}`} 
        className="pushpin pin-evidence" 
        style={{ '--pin-color': pinColor }}
      />
      
      <div className="rheader">
        <span
          className="ricon"
          style={{ color: m.color }}
        >
          {m.icon}
        </span>

        <span className="rclause">
          {risk.clause}
        </span>

        <span
          className="rbadge"
          style={{
            color: m.color,
            background: m.bg
          }}
        >
          {m.label}
        </span>

        <span className="inspect-eye-icon">🔍</span>
      </div>
    </div>
  )
}

export default function Analyzer() {

  const location = useLocation()

  const [url, setUrl] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [result, setResult] =
    useState(null)

  const [error, setError] =
    useState(null)

  const [companies, setCompanies] = useState([])
  const [companiesLoading, setCompaniesLoading] = useState(false)

  const [selectedRisk, setSelectedRisk] = useState(null)
  const [selectedRiskIndex, setSelectedRiskIndex] = useState(null)

  const risks =
    result?.risks || []

  const hi =
    result?.["Risk Score"]?.high || 0

  const me =
    result?.["Risk Score"]?.medium || 0

  const safe =
    100 - hi - me

  const lo =
    risks.filter(
      r => r.severity === 'low'
    ).length

  // Fetch logged in user from localStorage
  const userJson = localStorage.getItem('user')
  const user = userJson ? JSON.parse(userJson) : null

  useEffect(() => {

    if (location.state?.url) {

      setUrl(location.state.url)

    }

  }, [location.state])

  const fetchCompanies = async () => {
    setCompaniesLoading(true)
    try {
      const email = user?.email || "All";
      const res = await fetch(`http://localhost:8989/dashboard/companies/${email}`);
      const data = await res.json();
      setCompanies(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setCompaniesLoading(false)
    }
  };

  useEffect(() => {
    fetchCompanies()
  }, [])

  const [connections, setConnections] = useState([]);

  useEffect(() => {
    if (!result) return;
    const updateConnections = () => {
      const board = document.querySelector('.investigation-board');
      if (!board) return;
      const boardRect = board.getBoundingClientRect();
      
      const polaroidPin = document.getElementById('pin-polaroid');
      const dossierPin = document.getElementById('pin-dossier');
      const profilePin = document.getElementById('pin-profile');
      
      const newConns = [];
      
      if (polaroidPin && dossierPin) {
        const pRect = polaroidPin.getBoundingClientRect();
        const dRect = dossierPin.getBoundingClientRect();
        newConns.push({
          x1: pRect.left + pRect.width / 2 - boardRect.left,
          y1: pRect.top + pRect.height / 2 - boardRect.top,
          x2: dRect.left + dRect.width / 2 - boardRect.left,
          y2: dRect.top + dRect.height / 2 - boardRect.top,
          color: 'var(--yarn-color, #e8503a)'
        });
      }
      
      if (dossierPin && profilePin) {
        const dRect = dossierPin.getBoundingClientRect();
        const prRect = profilePin.getBoundingClientRect();
        newConns.push({
          x1: dRect.left + dRect.width / 2 - boardRect.left,
          y1: dRect.top + dRect.height / 2 - boardRect.top,
          x2: prRect.left + prRect.width / 2 - boardRect.left,
          y2: prRect.top + prRect.height / 2 - boardRect.top,
          color: 'var(--yarn-color, #e8503a)'
        });
      }

      // Connect the dossier to the risk clippings (up to first 4 clippings)
      for (let i = 0; i < Math.min(risks.length, 4); i++) {
        const clipPin = document.getElementById(`pin-risk-${i}`);
        if (dossierPin && clipPin) {
          const dRect = dossierPin.getBoundingClientRect();
          const cRect = clipPin.getBoundingClientRect();
          newConns.push({
            x1: dRect.left + dRect.width / 2 - boardRect.left,
            y1: dRect.top + dRect.height / 2 - boardRect.top,
            x2: cRect.left + cRect.width / 2 - boardRect.left,
            y2: cRect.top + cRect.height / 2 - boardRect.top,
            color: 'var(--yarn-color, #e8503a)'
          });
        }
      }
      
      setConnections(newConns);
    };
    
    const timer1 = setTimeout(updateConnections, 120);
    const timer2 = setTimeout(updateConnections, 600);
    const timer3 = setTimeout(updateConnections, 1500);
    
    window.addEventListener('resize', updateConnections);
    
    const obs = new ResizeObserver(updateConnections);
    const board = document.querySelector('.investigation-board');
    if (board) obs.observe(board);

    // Track click triggers (e.g. accordion expansions)
    const handleBoardClick = () => setTimeout(updateConnections, 250);
    board?.addEventListener('click', handleBoardClick);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      window.removeEventListener('resize', updateConnections);
      board?.removeEventListener('click', handleBoardClick);
      obs.disconnect();
    };
  }, [result, risks.length]);

  const analyze = async (overrideUrl) => {
    const urlToUse = typeof overrideUrl === 'string' ? overrideUrl : url;

    if (!urlToUse.trim()) return

    setLoading(true)

    setError(null)

    setResult(null)

    try {

      const res = await fetch(
        'http://localhost:8989/TandCs/checkT&Cs',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            URL: urlToUse.trim()
          }),
        }
      )

      if (!res.ok) {

        const e = await res.json()

        throw new Error(
          e.error || 'Server error'
        )

      }

      setResult(await res.json())

    } catch (e) {

      setError(e.message)

    } finally {

      setLoading(false)

    }
  }

  // Risks and derived safety metrics moved to top of component to resolve TDZ order

  return (

    <section className="analyzer">

      <div className="ana-hero scroll-reveal">

        <div className="ana-tag">
          ⚡ AI Legal Intelligence
        </div>

        <h1 className="ana-title">
          Decode what companies
          <br />
          <em>don't want you to read</em>
        </h1>

        <p className="ana-sub">
          Paste any website URL and get an instant AI-powered risk breakdown of their Terms & Conditions.
        </p>

      </div>

      <div className="input-card scroll-reveal">

        <div className="ana-input-row">

          <div className="ana-input-wrap">

            <span className="ana-prefix">
              https://
            </span>

            <input
              className="ana-url-input"
              type="text"
              placeholder="example.com"
              value={url}
              onChange={e =>
                setUrl(e.target.value)
              }
              onKeyDown={e =>
                e.key === 'Enter' && analyze()
              }
              disabled={loading}
              autoFocus
            />

          </div>
          <button
            className="ana-btn"
            onClick={analyze}
            disabled={loading || !url.trim()}
          >

            {loading
              ? <span className="spinner" />
              : <>Analyze <span>→</span></>
            }

          </button>

        </div>

        <p className="hint">

          Try:{' '}

          {[
            'twitter.com',
            'facebook.com',
            'chatgpt.com'
          ].map(ex => (

            <button
              key={ex}
              className="ex-btn"
              onClick={() =>
                setUrl('https://' + ex)
              }
            >
              {ex}
            </button>

          ))}

        </p>

      </div>

      {loading && (
        <div className="app-loader-container">
          <div className="hud-spinner-wrapper">
            <div className="hud-ring-outer" />
            <div className="hud-ring-middle" />
            <div className="hud-ring-inner" />
            <div className="hud-spinner-core">K</div>
          </div>
          <div className="hud-loader-text">
            SCANNING {url.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0].toUpperCase() || "DOCUMENT"}<span className="caret" />
          </div>
        </div>
      )}

      {error && (

        <div className="err-box">

          <span className="err-icon">
            ⚠
          </span>

          <div>

            <p className="err-title">
              Analysis Failed
            </p>

            <p className="err-msg">
              {error}
            </p>

          </div>

        </div>

      )}

      {result && !loading && (
        <div className="investigation-board-container scroll-reveal">
          <div className="board-frame-outer">
            <div className="board-frame-inner">
              <div className="investigation-board">
                
                {/* DYNAMIC SAG-YARN STRING LAYER */}
                <div className="yarn-overlay">
                  <svg className="yarn-svg" width="100%" height="100%">
                    {connections.map((c, i) => (
                      <g key={i}>
                        {/* Sag shadow path */}
                        <path
                          d={`M ${c.x1} ${c.y1} Q ${(c.x1 + c.x2)/2} ${Math.max(c.y1, c.y2) + 24} ${c.x2} ${c.y2}`}
                          fill="none"
                          stroke="rgba(0,0,0,0.5)"
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                        {/* Real yarn overlay */}
                        <path
                          className="yarn-string"
                          d={`M ${c.x1} ${c.y1} Q ${(c.x1 + c.x2)/2} ${Math.max(c.y1, c.y2) + 24} ${c.x2} ${c.y2}`}
                          fill="none"
                          stroke={c.color}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </g>
                    ))}
                  </svg>
                </div>

                {/* BOARD TACTICAL POLICE TAPE HEADER */}
                <div className="board-header">
                  <div className="police-tape">
                    <span>⚡ CRIME SCENE DO NOT CROSS</span>
                    <span>🕵️ AI LEGAL DETECTIVE DIVISION</span>
                    <span>🔍 DECODING CLAUSES</span>
                    <span>⚡ CRIME SCENE DO NOT CROSS</span>
                  </div>
                  
                  <div className="board-headline">
                    <div className="board-tape-piece left-tape"></div>
                    <h2>CASE FILE: {url.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0].toUpperCase()}</h2>
                    <div className="board-tape-piece right-tape"></div>
                  </div>
                  
                  <div className="board-meta-tag">
                    <span>CASE NO: #TC-{Math.floor(100000 + (safe * 345) % 900000)}</span>
                    <span>STATUS: ACTIVE EVIDENCE ANALYSIS</span>
                  </div>
                </div>

                {/* BOARD GRID LAYOUT */}
                <div className="board-grid">
                  
                  {/* LEFT SIDE: Folder, Polaroid, and Profiles */}
                  <div className="board-left-column">
                    
                    {/* POLAROID PHOTO MUGSHOT */}
                    <div className="polaroid-wrapper scroll-reveal">
                      <div id="pin-polaroid" className="pushpin pin-polaroid" style={{ '--pin-color': '#e8503a' }} />
                      <div className="polaroid-photo-frame">
                        <div className="polaroid-photo">
                          <div className="photo-glare" />
                          <svg
                            width="100%"
                            height="100%"
                            viewBox="0 0 240 240"
                          >
                            <circle
                              cx="120"
                              cy="120"
                              r="85"
                              fill="none"
                              stroke="rgba(255,255,255,0.03)"
                              strokeWidth="16"
                            />
                            <circle
                              className="safe-ring"
                              cx="120"
                              cy="120"
                              r="85"
                              fill="none"
                              strokeWidth="16"
                              strokeDasharray={`${safe * 5.34} 534`}
                              strokeDashoffset="0"
                            />
                            <circle
                              className="medium-ring"
                              cx="120"
                              cy="120"
                              r="85"
                              fill="none"
                              strokeWidth="16"
                              strokeDasharray={`${me * 5.34} 534`}
                              strokeDashoffset={-(safe * 5.34)}
                            />
                            <circle
                              className="high-ring"
                              cx="120"
                              cy="120"
                              r="85"
                              fill="none"
                              strokeWidth="16"
                              strokeDasharray={`${hi * 5.34} 534`}
                              strokeDashoffset={-((safe + me) * 5.34)}
                            />
                          </svg>
                          <div className="graph-center">
                            <div className="graph-total">{safe}</div>
                            <div className="graph-label">SAFETY RATINGS</div>
                          </div>
                        </div>
                        <div className="polaroid-label">
                          <p className="handwritten-label">Suspect Mugshot: {url.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]}</p>
                        </div>
                      </div>
                    </div>

                    {/* MANILA FOLDER DOSSIER */}
                    <div className="dossier-folder scroll-reveal">
                      <div id="pin-dossier" className="pushpin pin-dossier" style={{ '--pin-color': '#7878a0' }} />
                      <div className="dossier-tab">CASE REPORT // CLASSIFIED</div>
                      <div className="dossier-body">
                        <div className="paperclip" />
                        <div className="coffee-stain" />
                        
                        <div className={`ink-stamp ${safe < 50 ? 'stamp-danger' : safe < 80 ? 'stamp-warning' : 'stamp-secure'}`}>
                          {safe < 50 ? 'COMPROMISED' : safe < 80 ? 'WARN: PROCEED' : 'LOW RISK APPROVED'}
                        </div>
                        
                        <div className="dossier-memo-paper">
                          <h4>INVESTIGATION MEMO</h4>
                          <p className="typewriter-text">
                            {result.summary}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* SUSPECT PROFILE intel card */}
                    <div className="suspect-profile scroll-reveal">
                      <div id="pin-profile" className="pushpin pin-profile" style={{ '--pin-color': '#d4a843' }} />
                      <div className="profile-paper">
                        <div className="profile-header">
                          <div className="fingerprint-icon">👣</div>
                          <h3>SUSPECT INTEL</h3>
                        </div>
                        <table className="profile-table">
                          <tbody>
                            <tr>
                              <th>SUBJECT:</th>
                              <td>{url.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]}</td>
                            </tr>
                            <tr>
                              <th>EVALUATION:</th>
                              <td style={{ color: safe < 50 ? 'var(--hi)' : safe < 80 ? 'var(--me)' : 'var(--lo)', fontWeight: 'bold' }}>
                                {safe < 50 ? 'HIGH RISK THREAT' : safe < 80 ? 'WARNING ADVISORY' : 'SECURE COMPLIANT'}
                              </td>
                            </tr>
                            <tr className="charges-separator">
                              <th colSpan="2">CHARGES RECORDED:</th>
                            </tr>
                            <tr>
                              <th>HIGH THREAT:</th>
                              <td style={{ color: 'var(--hi)' }}>{hi} Counts</td>
                            </tr>
                            <tr>
                              <th>MEDIUM THREAT:</th>
                              <td style={{ color: 'var(--me)' }}>{me} Counts</td>
                            </tr>
                            <tr>
                              <th>LOW THREAT:</th>
                              <td style={{ color: 'var(--lo)' }}>{lo} Counts</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                  {/* RIGHT SIDE: Exhibits (Risk Clauses Pinned clippings) */}
                  <div className="board-right-column">
                    <div className="exhibits-chalkboard">
                      <h3>EXHIBITS & CHARGES EVIDENCE ({risks.length})</h3>
                      <div className="exhibits-list">
                        {risks.map((r, i) => (
                          <RiskCard
                            key={i}
                            risk={r}
                            index={i}
                            onSelect={(risk, idx) => {
                              setSelectedRisk(risk);
                              setSelectedRiskIndex(idx);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPUP EVIDENCE DOSSIER MODAL */}
      {selectedRisk && (
        <div className="evidence-modal-overlay" onClick={() => setSelectedRisk(null)}>
          <div className="evidence-modal-body" onClick={e => e.stopPropagation()}>
            <div className="evidence-modal-folder">
              <div className="modal-dossier-tab">EXHIBIT ANALYSIS ENTRY #{selectedRiskIndex + 1}</div>
              
              <div className="modal-dossier-body">
                <button className="modal-close-btn" onClick={() => setSelectedRisk(null)}>
                  ✖ CLOSE DOSSIER
                </button>
                
                <div className="modal-paperclip" />
                <div className="modal-coffee-stain" />
                
                {/* Vintage Severity ink stamp */}
                <div className={`modal-ink-stamp stamp-${selectedRisk.severity}`}>
                  {selectedRisk.severity === 'high' ? 'CRITICAL RISK' : selectedRisk.severity === 'medium' ? 'SUSPECT WARN' : 'SECURE'}
                </div>

                <div className="modal-evidence-header">
                  <h3>RISK CLAUSE EXAMINED:</h3>
                  <h2>{selectedRisk.clause}</h2>
                </div>

                <div className="modal-note-paper">
                  <div className="modal-note-fold-line" />
                  <h4>DETAILED THREAT SUMMARY:</h4>
                  <p className="modal-typewriter-text">
                    {selectedRisk.reason}
                  </p>
                </div>

                <div className="modal-footer-meta">
                  <span>CONFIDENTIAL ATTORNEY-CLIENT PRIVILEGED RECORD // AI SCAN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STICKY NOTES COMPANY DECK */}
      {companies.length > 0 && (
        <div className="companies-deck scroll-reveal">
          <h3 className="deck-title">📌 Quick Seach Board</h3>
          <div className="sticky-notes-container">
            {companies.map((comp, idx) => {
              const cleanDomain = comp.company.replace(/^(https?:\/\/)?(www\.)?/, "").split('/')[0];
              const brandName = cleanDomain.replace(/\.(com|org|net|co|io|edu|gov|us|uk|in|ai)$/i, "").toUpperCase();
              const monogram = brandName.slice(0, 2);
              
              // Alternating rotation values to simulate natural pinboard aesthetics
              const rotations = ['-1.5deg', '1.2deg', '-0.8deg', '1.6deg', '-1.2deg', '2deg'];
              const rotation = rotations[idx % rotations.length];
              
              // Vibrant curated palette of pastel colors with high readability text
              const colors = [
                { bg: 'linear-gradient(135deg, #fff9db 0%, #fff3bf 100%)', text: '#862e01', tape: 'rgba(255, 236, 153, 0.6)' }, // Warm Yellow
                { bg: 'linear-gradient(135deg, #e3faf2 0%, #c3fae8 100%)', text: '#087f5b', tape: 'rgba(150, 242, 215, 0.6)' }, // Soft Mint
                { bg: 'linear-gradient(135deg, #fff0f6 0%, #ffdeeb 100%)', text: '#a61e4d', tape: 'rgba(252, 194, 215, 0.6)' }, // Blush Pink
                { bg: 'linear-gradient(135deg, #edf2ff 0%, #dbe4ff 100%)', text: '#1a3782', tape: 'rgba(186, 200, 255, 0.6)' }, // Ice Blue
                { bg: 'linear-gradient(135deg, #f3f0ff 0%, #e5dbff 100%)', text: '#5f3dc4', tape: 'rgba(208, 191, 255, 0.6)' }, // Lavender
                { bg: 'linear-gradient(135deg, #fff4e6 0%, #ffe8cc 100%)', text: '#d9480f', tape: 'rgba(255, 216, 168, 0.6)' }  // Peach
              ];
              const color = colors[idx % colors.length];

              const targetUrl = comp.url || comp.company;

              return (
                <div 
                  key={comp._id || idx}
                  className="sticky-note"
                  style={{
                    '--rotation': rotation,
                    background: color.bg,
                    color: color.text,
                    '--tape-color': color.tape
                  }}
                  onClick={() => {
                    setUrl(targetUrl);
                    analyze(targetUrl);
                  }}
                >
                  <div className="sticky-note-tape" />
                  <div className="sticky-note-monogram">{monogram}</div>
                  <div className="sticky-note-brand">{brandName}</div>
                  <div className="sticky-note-domain">{cleanDomain}</div>
                  <div className="sticky-note-footer">
                    <span>⚡ Quick Scan</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </section>

  )
}