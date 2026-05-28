import "./Tracker.css";
import { useState } from "react";
const token =
localStorage.getItem("token");

export default function Tracker() {

  const [query, setQuery] = useState("");

  const [data, setData] = useState(null);

  const [searched, setSearched] = useState(false);

  const [loading, setLoading] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const GRAPH_WIDTH = 1300;
  const GRAPH_HEIGHT = 900;

  // Generate random static positions for space starfield once on mount
  const [stars] = useState(() => {
    return [...Array(80)].map((_, i) => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 2 + 1, // 1px to 3px
      delay: Math.random() * 3, // staggered delays
      duration: 2 + Math.random() * 3, // varying speeds
    }));
  });

  // ================= SEARCH =================

  const handleSearch = async () => {

    if (!query) return;

    try {

      setLoading(true);

      const res = await fetch(
        "http://localhost:8989/tracker/search",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization:`Bearer ${token}`
          },

          body: JSON.stringify({
            URL: query
          })
        }
      );

      const result = await res.json();

      console.log(result);

      setData(result);

      setSearched(true);

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }
  };

  // Dynamic tooltip flip (above / below) based on physical height relative to graph center
  const handleNodeMouseEnter = (e, index) => {
    setHoveredIndex(index);
    const nodeEl = e.currentTarget;
    const descEl = nodeEl.querySelector('.node-desc');
    if (!descEl) return;

    const nodeRect = nodeEl.getBoundingClientRect();
    const containerEl = document.querySelector('.web-container');
    if (!containerEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const containerCenterY = containerRect.top + containerRect.height / 2;
    const nodeCenterY = nodeRect.top + nodeRect.height / 2;

    if (nodeCenterY > containerCenterY) {
      descEl.classList.add('tooltip-above');
      descEl.classList.remove('tooltip-below');
    } else {
      descEl.classList.add('tooltip-below');
      descEl.classList.remove('tooltip-above');
    }
  };

  const handleNodeMouseLeave = (e) => {
    setHoveredIndex(null);
    const descEl = e.currentTarget.querySelector('.node-desc');
    if (descEl) {
      descEl.classList.remove('tooltip-above', 'tooltip-below');
    }
  };

  return (

    <div className="tracker-page">

      {/* Space Starfield Backdrop */}
      <div className="space-starfield">
        {stars.map((star, idx) => (
          <div
            key={idx}
            className="star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`
            }}
          />
        ))}
      </div>

      {/* ================= HEADING ================= */}

      {!searched && (

        <h1 className="tracker-heading">
          KNOW WHERE YOUR <em>DATA</em><br />
          WANDERS AROUND THE WORLD!
        </h1>

      )}

      {/* ================= INPUT ================= */}

      <div className={`input-wrap ${searched && data ? "top" : ""}`}>

        <input
  type="text"

  placeholder={
    token
      ? "Enter company URL..."
      : "Login required to use tracker"
  }

  className="trackerIn"

  value={query}

  disabled={!token}

  onChange={(e) =>
    setQuery(e.target.value)
  }

  onKeyDown={(e) => {

    if (!token) {

      alert("Please login first");

      return;
    }

    if (e.key === "Enter") {

      handleSearch();

    }

  }}
/>

{!loading && (

  <button
    className="trackBtn"

    disabled={!token}

    onClick={() => {

      if (!token) {

        alert("Please login first");

        return;

      }

      handleSearch();

    }}
  >
    {
      token
        ? "Track"
        : "Login First"
    }
  </button>

)}

      </div>

      {/* ================= LOADING ================= */}

      {loading && (
        <div className="tracker-loader-container">
          <div className="tracker-loader-wrapper">
            
            {/* Spinning Center Node */}
            <div className="tracker-loader-center-node">
              <div className="loader-node-spinner" />
              <div className="loader-node-core">
                <span className="loader-core-icon">🌎</span>
                <span className="loader-core-site">
                  {query.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0] || "SCANNING"}
                </span>
              </div>
            </div>

            {/* Thrown Yellow Balls (32 particles in 360 degrees) */}
            {[...Array(32)].map((_, i) => {
              const angle = (i / 32) * 2 * Math.PI;
              const xDir = Math.cos(angle);
              const yDir = Math.sin(angle);
              const delay = (i % 8) * 0.15; // staggered delays
              const speed = 1.2 + (i % 4) * 0.25; // varying speeds
              const size = 8 + (i % 3) * 4; // varying sizes
              return (
                <div 
                  key={i} 
                  className="thrown-data-ball" 
                  style={{
                    '--x-dir': xDir,
                    '--y-dir': yDir,
                    '--delay': `${delay}s`,
                    '--speed': `${speed}s`,
                    width: `${size}px`,
                    height: `${size}px`
                  }}
                />
              );
            })}

          </div>

          <div className="tracker-loader-text">
            MAPPING DATA TRAFFIC PATHWAYS<span className="caret" />
          </div>
        </div>
      )}

      {/* ================= GRAPH ================= */}

      {data && !loading && (

        <div className="graph-section">

          {/* Active Solar System Heading */}
          <h2 className="graph-active-heading">
            Solar System of <em>DATA</em>
          </h2>

          <div
            className="web-container"
            style={{
              width: `${GRAPH_WIDTH}px`,
              height: `${GRAPH_HEIGHT}px`
            }}
          >

            {/* ================= VISUAL ORBITAL PATHS (CONCENTRIC RINGS) ================= */}
            <div className="visual-orbit-ring" style={{ width: '480px', height: '480px' }} />
            <div className="visual-orbit-ring" style={{ width: '640px', height: '640px' }} />
            <div className="visual-orbit-ring" style={{ width: '800px', height: '800px' }} />
            <div className="visual-orbit-ring" style={{ width: '960px', height: '960px' }} />

            {/* ================= REVOLVING ORBITAL SYSTEM LINES ================= */}
            {data?.connections?.map((item, index) => {
              const angle = (index * 137.5) % 360;
              const orbitIndex = index % 4;
              const radius = 240 + (orbitIndex * 80);
              const duration = 100 + (orbitIndex * 30);
              const isLaser = hoveredIndex === index || hoveredIndex === "all";

              return (
                <div
                  key={`line-${index}`}
                  className="orbit-line-wrap"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '0',
                    height: '0',
                    '--start-angle': `${angle}deg`,
                    animation: `revolve-clockwise ${duration}s linear infinite`,
                  }}
                >
                  {/* Local SVG connection line along the local X-axis */}
                  <svg
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: -1,
                      width: `${radius}px`,
                      height: '2px',
                      overflow: 'visible',
                    }}
                  >
                    <line
                      className={`svg-line ${isLaser ? "laser-beam" : ""}`}
                      x1={0}
                      y1={1}
                      x2={radius}
                      y2={1}
                    />
                  </svg>
                </div>
              );
            })}

            {/* ================= REVOLVING ORBITAL SYSTEM NODES ================= */}
            {data?.connections?.map((item, index) => {
              const total = data.connections.length;
              const angle = (index * 137.5) % 360;
              const orbitIndex = index % 4;
              const radius = 240 + (orbitIndex * 80);
              const duration = 100 + (orbitIndex * 30);
              const nodeSize = total > 15 ? 88 : total > 8 ? 98 : 110;
              const fontSize = total > 15 ? 11.5 : total > 8 ? 12 : 13;
              const isActive = hoveredIndex === index;

              return (
                <div
                  key={`node-${index}`}
                  className={`orbit-node-wrap ${isActive ? "active-hover" : ""}`}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '0',
                    height: '0',
                    '--start-angle': `${angle}deg`,
                    animation: `revolve-clockwise ${duration}s linear infinite`,
                  }}
                >
                  {/* Planet Node placed at local (radius, 0) */}
                  <div
                    className="node"
                    onMouseEnter={(e) => handleNodeMouseEnter(e, index)}
                    onMouseLeave={handleNodeMouseLeave}
                    style={{
                      position: 'absolute',
                      left: `${radius}px`,
                      top: 0,
                      width: `${nodeSize}px`,
                      height: `${nodeSize}px`,
                      fontSize: `${fontSize}px`,
                      '--start-angle': `${-angle}deg`,
                      animation: `counter-revolve-clockwise ${duration}s linear infinite`,
                      animationDelay: `${index * 40}ms`,
                    }}
                  >
                    {/* Dynamic Hover Particles (12 particles exploding outwards) */}
                    {[...Array(12)].map((_, i) => {
                      const particleAngle = (i / 12) * 2 * Math.PI;
                      const xDir = Math.cos(particleAngle);
                      const yDir = Math.sin(particleAngle);
                      const delay = (i % 4) * 0.15;
                      const speed = 1.0 + (i % 3) * 0.2;
                      const size = 6 + (i % 2) * 3;
                      return (
                        <div 
                          key={i} 
                          className="node-particle" 
                          style={{
                            '--x-dir': xDir,
                            '--y-dir': yDir,
                            '--delay': `${delay}s`,
                            '--speed': `${speed}s`,
                            width: `${size}px`,
                            height: `${size}px`
                          }}
                        />
                      );
                    })}

                    <div className="node-inner">
                      <div className="node-title">
                        {item.name
                          .replace(/\(inferred\)/gi, "")
                          .replace(/\(detected\)/gi, "")
                          .replace(/\.[a-z]{2,}$/gi, "")
                          .trim()
                        }
                      </div>
                    </div>
                    <div className="node-desc">
                      {item.reason}
                    </div>
                  </div>
                </div>
              );
            })}

            <div 
              className="center-node-wrap"
              onMouseEnter={() => setHoveredIndex("all")}
              onMouseLeave={() => setHoveredIndex(null)}
            >

              {/* Center Node Dynamic Hover Particles (24 particles exploding outwards) */}
              {[...Array(24)].map((_, i) => {
                const particleAngle = (i / 24) * 2 * Math.PI;
                const xDir = Math.cos(particleAngle);
                const yDir = Math.sin(particleAngle);
                const delay = (i % 6) * 0.15;
                const speed = 1.2 + (i % 4) * 0.2;
                const size = 7 + (i % 3) * 3;
                return (
                  <div 
                    key={i} 
                    className="node-particle" 
                    style={{
                      '--x-dir': xDir,
                      '--y-dir': yDir,
                      '--delay': `${delay}s`,
                      '--speed': `${speed}s`,
                      width: `${size}px`,
                      height: `${size}px`
                    }}
                  />
                );
              })}

              {data?.safetyScore && (() => {

  const safe =
    data.safetyScore.safe || 0;

  const radius = 102;

  const circumference =
    2 * Math.PI * radius;

const risk = 100 - safe;

const progress =
  circumference -
  (risk / 100) * circumference;
  let ringClass = "safe-ring";

  if (safe < 70) {
    ringClass = "medium-ring";
  }

  if (risk > 60) {
    ringClass = "high-ring";
  }

  return (

    <svg
      className="tracker-risk-ring"
      width="260"
      height="260"
    >

      {/* BASE RING */}

      <circle
        cx="130"
        cy="130"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="12"
      />

      {/* PROGRESS */}

      <circle
        className={ringClass}
        cx="130"
        cy="130"
        r={radius}
        fill="none"
        strokeWidth="12"
        strokeDasharray={circumference}
        strokeDashoffset={progress}
      />

    </svg>

  );

})()}

              {/* CENTER NODE */}

              <div className="center-node">

                 <div className="center-site">
                   {(data.site || query)
                     .replace(/^(https?:\/\/)?(www\.)?/, "") // Strip http/https and www
                     .split('/')[0]                          // Get domain only
                     .replace(/\.[a-z]{2,}(\.[a-z]{2,})?$/i, "") // Strip .com, .co.uk, .org, etc.
                     .toUpperCase()
                   }
                 </div>

                {data?.safetyScore && (

                  <div className="center-score">
                    {data.safetyScore.safe}% Safe
                  </div>

                )}

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );
}