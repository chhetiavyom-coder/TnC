import React, { useState, useEffect } from 'react';
import './Sidebar.css';
import { Link } from 'react-router-dom';

const UpdatesSidebar = ({ onSelectCompany, loadingCompany }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [inputValue, setInputValue] = useState('');
  const [companies, setCompanies] = useState([]);
  const [isAdding, setIsAdding] = useState(false);

  const getMonogram = (name) => {
    return name.replace(/^(https?:\/\/)?(www\.)?/, '').substring(0, 2).toUpperCase();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  const fetchCompanies = async () => {
    try {
      const email = user?.email || "All";
      const res = await fetch(`http://localhost:8989/dashboard/companies/${email}`);
      const data = await res.json();
      setCompanies(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Please login first");
      return;
    }
    if (!inputValue.trim() || isAdding) return;
    setIsAdding(true);
    try {
      await fetch(
        'http://localhost:8989/dashboard/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            comp: inputValue.trim().toLowerCase(),
            user: user?.email
          })
        }
      );
      setInputValue('');
      await fetchCompanies();
    } catch (err) {
      console.error("Add Error:", err);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="Updates">
        {/* ───────────────── HEADER & TOGGLE ───────────────── */}
        <div className="sidebar-header-row">
          {!isCollapsed && (
            <Link to="/" className="sidebar-logo">
              Know<span>Clause</span>
            </Link>
          )}
          <button
            type="button"
            className="sidebar-toggle-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand Console" : "Collapse Console"}
          >
            {isCollapsed ? "»" : "«"}
          </button>
        </div>

        <div className="sidebar-top">
          {user ? (
            <div className="userProfileWrap">
              <div className="userProfile" title={user.username} style={{ '--i': 1 }}>
                <span className="profile-icon">👤</span>
                <span className="collapsible-text">{user.username}</span>
              </div>
              <button
                className="logoutBtn collapsible-text"
                onClick={logout}
                title="Logout"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-link-wrap">
              <button className="loginBtn" title="Login" style={{ '--i': 1 }}>
                <span className="profile-icon"></span>
                <span className="collapsible-text">Login</span>
              </button>
            </Link>
          )}

          <div className="title-row">
            {isCollapsed ? (
              <div className="telemetry-logo" title="Updates Feed" style={{ '--i': 2 }}>⚡</div>
            ) : (
              <>
                <h2 className="sidebar-title collapsible-text">Updates</h2>
                <div className="info-wrap">
                  <button className="info-btn">i</button>
                  <div className="info-popup">
                    This sidebar compares older and latest Terms & Conditions of websites.
                    <br /><br />
                    Add companies you want to track.
                    <br /><br />
                    <em>*Login required for personal tracking.</em>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ───────────────── INPUT ───────────────── */}
        {isCollapsed ? (
          <button
            type="button"
            className="collapsed-search-trigger"
            onClick={() => setIsCollapsed(false)}
            title="Add tracked company"
            style={{ '--i': 3 }}
          >
            🔍
          </button>
        ) : (
          <form onSubmit={handleAdd} className="sidebar-form collapsible-element">
            <div className="input-container">
              <span className="input-txt">www.</span>
              <input
                className={`sidebar-input ${isAdding ? 'loading-input' : ''}`}
                placeholder={!token ? "Login first" : isAdding ? "Adding..." : "site of interest"}
                value={inputValue}
                onChange={(e) => {
                  if (!token) {
                    alert("Please login first");
                    return;
                  }
                  setInputValue(e.target.value);
                }}
                disabled={!token || isAdding}
              />
              {isAdding && <div className="mini-spinner"></div>}
              <span className="input-txt">.com</span>
            </div>
          </form>
        )}

        {/* ───────────────── LIST ───────────────── */}
        <div className="sidebar-list">
          {companies.map((item, index) => {
            const isLoadingThis = loadingCompany === item.company;
            return (
              <button
                key={index}
                className={`sidebar-btn ${isLoadingThis ? 'loading-btn' : ''}`}
                onClick={() => onSelectCompany(item.company)}
                title={item.company}
                disabled={!!loadingCompany}
                style={{ '--i': index + 4 }}
              >
                {isLoadingThis ? (
                  <div className="mini-spinner" style={{ margin: '0 auto' }}></div>
                ) : (
                  <span className="btn-monogram">{getMonogram(item.company)}</span>
                )}
                <span className="collapsible-text">
                  {isLoadingThis ? 'Analyzing...' : item.company}
                </span>
                {isCollapsed && (
                  <span className="hover-tooltip">
                    {isLoadingThis ? 'Analyzing...' : item.company}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="line" />

      {/* ───────────────── TRACKER ───────────────── */}
      <div className="tracker">
        <p className="tracker-txt collapsible-text">
          Track where your data is passed around
        </p>
        <Link to="/tracker">
          <button className="tracker-btn" title="Data Detective Tracker" style={{ '--i': companies.length + 4 }}>
            <span className="tracker-icon">🔍</span>
            <span className="collapsible-text">DATA DETECTIVE</span>
          </button>
        </Link>
      </div>
    </aside>

  );

};

export default UpdatesSidebar;