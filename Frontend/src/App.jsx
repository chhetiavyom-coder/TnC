import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Menu from './comps/Menu';
import Home from './comps/Home';
import Analyzer from './comps/Analyzer';
import WhatAreTnCs from './comps/WhatAreTnCs';
import Cookies from './comps/Cookies';
import StaySafe from './comps/StaySafe';
import Footer from './comps/Footer';
import UpdatesSidebar from './comps/UpdatesSidebar';
import Tracker from './comps/Tracker';
import Compare from './comps/Compare';
import Login from './comps/Login'
import Signup from './comps/Signup'
const parseClause = (clauseStr) => {
  if (!clauseStr) return { oldClause: '—', newClause: '—' };
  const cleanStr = clauseStr.trim();
  
  // Try to find Old clause and New clause prefixes
  const oldIndex = cleanStr.toLowerCase().indexOf('old clause:');
  const newIndex = cleanStr.toLowerCase().indexOf('new clause:');
  
  if (oldIndex !== -1 && newIndex !== -1 && newIndex > oldIndex) {
    const oldPart = cleanStr.substring(oldIndex + 'old clause:'.length, newIndex).trim();
    const newPart = cleanStr.substring(newIndex + 'new clause:'.length).trim();
    return { oldClause: oldPart, newClause: newPart };
  }
  
  // Try without "clause" word, e.g. "Old: ... \n New: ..."
  const oldIndex2 = cleanStr.toLowerCase().indexOf('old:');
  const newIndex2 = cleanStr.toLowerCase().indexOf('new:');
  if (oldIndex2 !== -1 && newIndex2 !== -1 && newIndex2 > oldIndex2) {
    const oldPart = cleanStr.substring(oldIndex2 + 'old:'.length, newIndex2).trim();
    const newPart = cleanStr.substring(newIndex2 + 'new:'.length).trim();
    return { oldClause: oldPart, newClause: newPart };
  }
  
  // Fallback: If there are newlines, split it
  const lines = cleanStr.split(/\r?\n+/);
  if (lines.length >= 2) {
    const firstLine = lines[0];
    const secondLine = lines.slice(1).join('\n');
    return {
      oldClause: firstLine.replace(/^(old clause|old):\s*/i, '').trim(),
      newClause: secondLine.replace(/^(new clause|new):\s*/i, '').trim()
    };
  }
  
  return {
    oldClause: '—',
    newClause: cleanStr
  };
};

export default function App() {
  const mode = useSelector((state) => state.theme.mode);
  const location = useLocation(); // Monitors URL changes[cite: 6]
  
  const [activeSummary, setActiveSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingCompany, setLoadingCompany] = useState(null);

  // Closes the update summary and resets scroll to top if the user navigates via the top Menu
  useEffect(() => {
    setActiveSummary(null);
    const mainWrapper = document.querySelector('.main-content-wrapper');
    if (mainWrapper) {
      mainWrapper.scrollTo(0, 0);
    }
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.className = mode;
  }, [mode]);

  // Scroll-reveal Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.08 }
    );

    const observedElements = new WeakSet();

    const registerElements = () => {
      const elements = document.querySelectorAll(
        '.feat-card, .rcard, .try-pill, .stat, .home-hero, .ana-hero, .compare-inputs, .input-card, .compare-head, .compare-btn, .result-card, .compare-telemetry-hub, .risk-card, .risk-graph, .sum-card, .risk-sec, .home-try, .scroll-reveal'
      );
      elements.forEach((el) => {
        if (!observedElements.has(el)) {
          if (!el.classList.contains('scroll-reveal')) {
            el.classList.add('scroll-reveal');
          }
          observer.observe(el);
          observedElements.add(el);
        }
      });
    };

    // Run registration after a tiny timeout to ensure elements are mounted
    const timer = setTimeout(registerElements, 120);

    // Set up MutationObserver to automatically register newly added elements (e.g. from async fetches)
    const mutationObserver = new MutationObserver((mutations) => {
      let shouldRegister = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          shouldRegister = true;
          break;
        }
      }
      if (shouldRegister) {
        registerElements();
      }
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [location.pathname, activeSummary, loading]);

  const handleFetchSummary = async (company) => {
    setLoading(true);
    setLoadingCompany(company);
    setActiveSummary(null); 
    try {
      const res = await fetch(`http://localhost:8989/dashboard/check/${company}`);
      const data = await res.json();
      setActiveSummary(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
      setLoadingCompany(null);
    }
  };

  const isHomePage = location.pathname === '/';

  return (
    <div className={`app-container ${isHomePage ? 'homepage-layout' : ''}`}>
      {!isHomePage && (
        <UpdatesSidebar onSelectCompany={handleFetchSummary} loadingCompany={loadingCompany} />
      )}

      <div className="main-content-wrapper">
        <Menu />
        
        <main style={{ flex: 1 }}>
          {loading ? (
            <div className="app-loader-container">
              <div className="hud-spinner-wrapper">
                <div className="hud-ring-outer" />
                <div className="hud-ring-middle" />
                <div className="hud-ring-inner" />
                <div className="hud-spinner-core">K</div>
              </div>
              <div className="hud-loader-text">
                DECODING {loadingCompany || "CLAUSES"}<span className="caret" />
              </div>
            </div>
          ) : activeSummary ? (
            <div className="summary-proper" style={{ padding: '40px', maxWidth: '1100px', margin: '0 auto' }}>
              <button 
                onClick={() => setActiveSummary(null)} 
                style={{ color: 'var(--ac)', cursor: 'pointer', background: 'none', border: '1px solid var(--bd)', padding: '8px 16px', borderRadius: '6px', fontSize: '16px', marginBottom: '20px' }}
              >
                ← Back to App
              </button>
              
              <h1 style={{ fontSize: '48px', fontFamily: 'Cormorant Garamond', marginBottom: '20px' }}>Update Details</h1>
              
              <div className="sum-card" style={{ background: 'var(--sf)', padding: '32px', borderRadius: '12px', border: '1px solid var(--bd2)', marginBottom: '30px' }}>
                <div style={{ color: 'var(--a3)', fontSize: '18px', marginBottom: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}>Summary</div>
                <p style={{ fontSize: '24px', lineHeight: '1.6' }}>{activeSummary.summary}</p>
              </div>

              <div className="diff-table-container">
                <table className="diff-table">
                  <thead>
                    <tr>
                      <th className="th-old">Original Clause</th>
                      <th className="th-new">Updated Clause</th>
                      <th className="th-desc">Impact & Explanation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeSummary.changes?.map((changeObj, i) => {
                      const { oldClause, newClause } = parseClause(changeObj.clause);
                      return (
                        <tr key={i} className="table-row-reveal" style={{ '--row-i': i }}>
                          <td className="td-old">
                            <div className="clause-box old-clause">
                              {oldClause}
                            </div>
                          </td>
                          <td className="td-new">
                            <div className="clause-box new-clause">
                              {newClause}
                            </div>
                          </td>
                          <td className="td-desc">
                            <div className="desc-box">
                              <p className="desc-text">{changeObj.description}</p>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/analyzer" element={<Analyzer />} />
              <Route path="/tncs" element={<WhatAreTnCs />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/safe" element={<StaySafe />} />
              <Route path='/tracker' element={<Tracker/>}/>
              <Route path='/compare' element={<Compare/>}/>
              <Route path='/login' element={<Login/>}/>
              <Route path="/signup" element={<Signup />} />
            </Routes>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}