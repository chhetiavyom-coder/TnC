// ================= COMPARE =================

import React, { useState } from 'react'
import './Compare.css'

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
  }
}

const Compare = () => {

  const [url1, setUrl1] = useState('')
  const [url2, setUrl2] = useState('')

  const [result1, setResult1] = useState(null)
  const [result2, setResult2] = useState(null)

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState(null)

  const analyze = async (custom1, custom2) => {

    const target1 = typeof custom1 === 'string' ? custom1 : url1;
    const target2 = typeof custom2 === 'string' ? custom2 : url2;

    if (!target1.trim() || !target2.trim())
      return

    try {

      setLoading(true)
      setError(null)
      setResult1(null)
      setResult2(null)

      const [res1, res2] = await Promise.all([

        fetch(
          'http://localhost:8989/TandCs/checkT&Cs',
          {
            method: 'POST',

            headers: {
              'Content-Type': 'application/json'
            },

            body: JSON.stringify({
              URL: target1.trim()
            })
          }
        ),

        fetch(
          'http://localhost:8989/TandCs/checkT&Cs',
          {
            method: 'POST',

            headers: {
              'Content-Type': 'application/json'
            },

            body: JSON.stringify({
              URL: target2.trim()
            })
          }
        )

      ])

      if (!res1.ok || !res2.ok) {
        throw new Error(
          'Failed to compare websites'
        )
      }

      const data1 = await res1.json()
      const data2 = await res2.json()

      setResult1(data1)
      setResult2(data2)

    } catch (e) {

      setError(e.message)

    } finally {

      setLoading(false)

    }
  }

  const renderGraph = (result) => {

    const high =
      result?.["Risk Score"]?.high || 0

    const medium =
      result?.["Risk Score"]?.medium || 0

    const safe =
      100 - high - medium

    return (

      <div className="risk-graph">

        <svg
          width="240"
          height="240"
          viewBox="0 0 240 240"
        >

          <circle
            cx="120"
            cy="120"
            r="90"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="18"
          />

          <circle
            className="safe-ring"
            cx="120"
            cy="120"
            r="90"
            fill="none"
            strokeWidth="18"
            strokeDasharray={`${safe * 5.65} 565`}
            strokeDashoffset="0"
          />

          <circle
            className="medium-ring"
            cx="120"
            cy="120"
            r="90"
            fill="none"
            strokeWidth="18"
            strokeDasharray={`${medium * 5.65} 565`}
            strokeDashoffset={-(safe * 5.65)}
          />

          <circle
            className="high-ring"
            cx="120"
            cy="120"
            r="90"
            fill="none"
            strokeWidth="18"
            strokeDasharray={`${high * 5.65} 565`}
            strokeDashoffset={
              -((safe + medium) * 5.65)
            }
          />

        </svg>

        <div className="graph-center">

          <div className="graph-total">
            {safe}
          </div>

          <div className="graph-label">
            SAFETY SCORE
          </div>

        </div>

      </div>

    )
  }

  return (

    <div className='compare-page'>

      <div className='compare-head scroll-reveal'>

        <h1 className='compare-title'>
          Risk Comparison
        </h1>
        <p className='compare-sub'>
          Cross-examine legal frameworks, consent vectors, and risk indices between two platforms to expose hidden terms asymmetries.
        </p>

      </div>

      <div className='compare-inputs scroll-reveal'>

        <input
          className='url'
          type='text'
          placeholder='FIRST-SITE'
          value={url1}
          onChange={(e) =>
            setUrl1(e.target.value)
          }
          disabled={loading}
        />

        <div className='vs'>
          VS
        </div>

        <input
          className='url'
          type='text'
          placeholder='SECOND-SITE'
          value={url2}
          onChange={(e) =>
            setUrl2(e.target.value)
          }
          disabled={loading}
        />

      </div>

      <button
        className='compare-btn scroll-reveal'
        onClick={analyze}
        disabled={loading}
      >

        {loading
          ? 'Analyzing...'
          : 'Compare'}

      </button>

      {!result1 && !result2 && !loading && (
        <div className="compare-showcase scroll-reveal">
          <div className="showcase-header">
            <h3>Tactical Contrast Decrypters</h3>
            <p>Select a quick sample to instantly evaluate clause variances, risk scoring differentials, and tracker profiles between massive platforms.</p>
            <button className="quick-try-btn" onClick={() => analyze('twitter.com', 'facebook.com')}>
              <i className="uil uil-bolt-alt"></i> Run Sample Comparison (Twitter vs Facebook)
            </button>
          </div>
          
          <div className="showcase-grid">
            <div className="showcase-card">
              <div className="showcase-icon">
                <i className="uil uil-gavel"></i>
              </div>
              <h4>Arbitration Clauses</h4>
              <p>Compare class-action waiver provisions and jurisdictional liability caps designed to restrict consumer legal options.</p>
            </div>
            
            <div className="showcase-card">
              <div className="showcase-icon">
                <i className="uil uil-shield-slash"></i>
              </div>
              <h4>Cookie Disparities</h4>
              <p>Contrast cross-site tracking profiles, fingerprinting heuristics, and third-party partner shares across platforms.</p>
            </div>
            
            <div className="showcase-card">
              <div className="showcase-icon">
                <i className="uil uil-sync"></i>
              </div>
              <h4>Legal Consent Drift</h4>
              <p>Detect silent terms updates, unilateral policy mutation parameters, and retroactive consent grandfather clauses.</p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="compare-loader-container">
          <div className="beyblade-arena">
            <div className="arena-grid" />
            <div className="arena-center-mark" />

            {/* Spark & shockwave impact effects in the center */}
            <div className="collision-spark spark-shockwave" />
            <div className="collision-spark spark-particles" />
            <div className="collision-flash" />

            {/* Left Beyblade (Gold - representing URL1) */}
            <div className="beyblade left-blade">
              <svg className="beyblade-svg" viewBox="0 0 120 120">
                <defs>
                  <radialGradient id="leftGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(212, 168, 67, 0.4)" />
                    <stop offset="100%" stopColor="rgba(212, 168, 67, 0)" />
                  </radialGradient>
                </defs>
                <circle cx="60" cy="60" r="58" fill="url(#leftGlow)" />
                {/* Outer Attack Ring */}
                <g className="beyblade-attack-ring">
                  {/* Three aggressive swept-back blades */}
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                  />
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                    transform="rotate(120, 60, 60)" 
                  />
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                    transform="rotate(240, 60, 60)" 
                  />
                </g>
                {/* Weight Disk (Octagonal Metal Plate) */}
                <g className="beyblade-weight-disk">
                  <polygon 
                    points="60,25 81,34 95,60 81,86 60,95 39,86 25,60 39,34" 
                    fill="rgba(0,0,0,0.4)" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinejoin="round"
                  />
                  <circle cx="60" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                </g>
                {/* Static Core (Wobbles but doesn't spin, keeping text legible) */}
                <g className="beyblade-core">
                  <circle cx="60" cy="60" r="20" fill="rgba(15,15,20,0.95)" stroke="currentColor" strokeWidth="2.5" />
                  <circle cx="60" cy="60" r="14" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
                  <text x="60" y="66" textAnchor="middle" className="bit-chip-text">A</text>
                </g>
              </svg>
            </div>

            {/* Right Beyblade (Teal - representing URL2) */}
            <div className="beyblade right-blade">
              <svg className="beyblade-svg" viewBox="0 0 120 120">
                <defs>
                  <radialGradient id="rightGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(58, 184, 176, 0.4)" />
                    <stop offset="100%" stopColor="rgba(58, 184, 176, 0)" />
                  </radialGradient>
                </defs>
                <circle cx="60" cy="60" r="58" fill="url(#rightGlow)" />
                {/* Outer Attack Ring */}
                <g className="beyblade-attack-ring">
                  {/* Three aggressive swept-back blades */}
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                  />
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                    transform="rotate(120, 60, 60)" 
                  />
                  <path 
                    d="M 60,10 C 80,10 95,25 102,40 L 110,35 L 95,55 C 80,50 75,45 60,45 C 50,45 45,50 48,40 C 51,30 50,10 60,10 Z" 
                    fill="currentColor" 
                    opacity="0.9" 
                    transform="rotate(240, 60, 60)" 
                  />
                </g>
                {/* Weight Disk (Octagonal Metal Plate) */}
                <g className="beyblade-weight-disk">
                  <polygon 
                    points="60,25 81,34 95,60 81,86 60,95 39,86 25,60 39,34" 
                    fill="rgba(0,0,0,0.4)" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinejoin="round"
                  />
                  <circle cx="60" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                </g>
                {/* Static Core (Wobbles but doesn't spin, keeping text legible) */}
                <g className="beyblade-core">
                  <circle cx="60" cy="60" r="20" fill="rgba(15,15,20,0.95)" stroke="currentColor" strokeWidth="2.5" />
                  <circle cx="60" cy="60" r="14" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
                  <text x="60" y="66" textAnchor="middle" className="bit-chip-text">B</text>
                </g>
              </svg>
            </div>
          </div>

          <div className="beyblade-loader-text">
            LAUNCHING LEGAL BEYBLADES<span className="caret" />
          </div>
          <div className="beyblade-loader-subtext">
            CLASHING CLAUSES & SIMULATING CONTRACT COLLISION
          </div>
        </div>
      )}

      {error && (
        <div className='compare-error'>
          {error}
        </div>
      )}

      {result1 && result2 && !loading && (
        <>
          <div className='compare-telemetry-hub scroll-reveal'>
            <div className='hub-metric'>
              <span className='hub-label'>SITE A TOTAL RISKS</span>
              <span className='hub-value'>{result1.risks?.length || 0}</span>
            </div>
            <div className='hub-metric'>
              <span className='hub-label'>SITE B TOTAL RISKS</span>
              <span className='hub-value'>{result2.risks?.length || 0}</span>
            </div>
            <div className='hub-metric'>
              <span className='hub-label'>VARIANCE DELTA</span>
              <span className='hub-value variance'>
                {Math.abs((result1.risks?.length || 0) - (result2.risks?.length || 0))}
              </span>
            </div>
            <div className='hub-metric'>
              <span className='hub-label'>SIMILARITY DELTA</span>
              <span className='hub-value'>
                {Math.round((1 - Math.abs((result1.risks?.length || 0) - (result2.risks?.length || 0)) / Math.max(result1.risks?.length || 1, result2.risks?.length || 1)) * 100)}%
              </span>
            </div>
          </div>

          <div className='results-grid'>

            <div className='result-card scroll-reveal' style={{ transitionDelay: '100ms' }}>

              <div className='site-name'>
                {url1}
              </div>

            {renderGraph(result1)}

            <div className='risk-list'>

              {result1.risks?.map(
                (risk, index) => {

                const sev =
                  SEV[risk.severity]
                  || SEV.low

                return (

                  <div
                    key={index}
                    className='risk-card scroll-reveal'
                    style={{
                      borderColor:
                        sev.color,

                      background:
                        sev.bg,
                      
                      transitionDelay: `${index * 50}ms`
                    }}
                  >

                    <div
                      className='risk-sev'
                      style={{
                        color:
                          sev.color
                      }}
                    >

                      {sev.icon}
                      {' '}
                      {sev.label}

                    </div>

                    <div className='risk-clause'>
                      {risk.clause}
                    </div>

                    <div className='risk-reason'>
                      {risk.reason}
                    </div>

                  </div>

                )

              })}

            </div>

          </div>

          <div className='result-card scroll-reveal' style={{ transitionDelay: '200ms' }}>

            <div className='site-name'>
              {url2}
            </div>

            {renderGraph(result2)}

            <div className='risk-list'>

              {result2.risks?.map(
                (risk, index) => {

                const sev =
                  SEV[risk.severity]
                  || SEV.low

                return (

                  <div
                    key={index}
                    className='risk-card scroll-reveal'
                    style={{
                      borderColor:
                        sev.color,

                      background:
                        sev.bg,

                      transitionDelay: `${index * 50}ms`
                    }}
                  >

                    <div
                      className='risk-sev'
                      style={{
                        color:
                          sev.color
                      }}
                    >

                      {sev.icon}
                      {' '}
                      {sev.label}

                    </div>

                    <div className='risk-clause'>
                      {risk.clause}
                    </div>

                    <div className='risk-reason'>
                      {risk.reason}
                    </div>

                  </div>

                )

              })}

            </div>

          </div>

        </div>
      </>
      )}

    </div>

  )
}

export default Compare