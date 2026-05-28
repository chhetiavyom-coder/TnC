import { useState } from "react";
import "./signup.css";
import { Link } from 'react-router-dom';

function Login() {

  const [loading,
    setLoading] =
    useState(false);

  const [email,
    setEmail] =
    useState("");

  const [password,
    setPassword] =
    useState("");

  const [message,
    setMessage] =
    useState("");

  // ─────────────────────────────
  // POLICY POPUP STATES
  // ─────────────────────────────

  const [policyPopup,
    setPolicyPopup] =
    useState([]);

  const [showPopup,
    setShowPopup] =
    useState(false);

  const [selectedCompany,
    setSelectedCompany] =
    useState(0);

  // Helper functions for aesthetic popup site name and summary display
  const formatCompanyName = (name) => {
    if (!name) return "";
    let clean = name.replace(/^(https?:\/\/)?(www\.)?/, "");
    clean = clean.split('/')[0];
    clean = clean.replace(/\.(com|org|net|co|io|edu|gov|us|uk|in|ai)$/i, "");
    return clean.toUpperCase();
  };

  const getMonogram = (name) => {
    if (!name) return "??";
    let clean = name.replace(/^(https?:\/\/)?(www\.)?/, "").split('/')[0];
    clean = clean.replace(/\.(com|org|net|co|io|edu|gov|us|uk|in|ai)$/i, "");
    return clean.slice(0, 2).toUpperCase();
  };

  const parseSummaryBullets = (summaryText) => {
    if (!summaryText) return [];
    return summaryText
      .split(/\n+/)
      .map(line => line.replace(/^[\s-*•○]+/, "").trim())
      .filter(line => line.length > 0);
  };

  // ─────────────────────────────
  // LOGIN
  // ─────────────────────────────

  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const response = await fetch(

        "http://localhost:8989/authRouter/login",

        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

          },

          body: JSON.stringify({

            email,
            password,

          }),

        }

      );

      const data =
        await response.json();

      // ─────────────────────────────
      // SUCCESS
      // ─────────────────────────────

      if (response.ok) {

        localStorage.setItem(

          "token",

          data.token

        );

        localStorage.setItem(

          "user",

          JSON.stringify(
            data.user
          )

        );

        // ─────────────────────────────
        // FETCH POLICY CHANGES
        // ─────────────────────────────

        const changesRes =
          await fetch(

            "http://localhost:8989/dashboard/policy-changes",

            {

              method: "POST",

              headers: {

                "Content-Type":
                  "application/json"

              },

              body: JSON.stringify({

                companies:
                  data.companies,

                lastLogin:
                  data.lastLogin,

                currentLogin:
                  data.currentLogin

              })

            }

          );

        const changes =
          await changesRes.json();

        console.log(changes);

        // ─────────────────────────────
        // SHOW POPUP
        // ─────────────────────────────

        if (
          changes.length > 0
        ) {

          setPolicyPopup(
            changes
          );

          setShowPopup(
            true
          );

        }

        setMessage(
          "Login Successful"
        );

        // ─────────────────────────────
        // NO POPUP
        // ─────────────────────────────

        if (
          changes.length === 0
        ) {

          setLoading(false);

          setTimeout(() => {

            window.location.href =
              "/";

          }, 1000);

        }

      }

      // ─────────────────────────────
      // FAILED LOGIN
      // ─────────────────────────────

      else {

        setLoading(false);

        setMessage(
          data.message
        );

      }

    } catch (error) {

      console.error(error);

      setLoading(false);

      setMessage(
        "Login failed"
      );

    }

  };

  // ─────────────────────────────
  // CLOSE POPUP
  // ─────────────────────────────

  const closePopup = () => {

    setShowPopup(false);

    setLoading(false);

    window.location.href = "/";

  };

  return (

    <>

      <section className="signup-page">

        <div className="form_container">

          <h2>

            Login

          </h2>

          <form

            className="login_form"

            onSubmit={handleLogin}

          >

            {/* EMAIL */}

            <div className="input_box">

              <input

                type="email"

                placeholder=
                "Enter your email"

                required

                value={email}

                onChange={(e) =>

                  setEmail(
                    e.target.value
                  )

                }

              />

              <i className=
              "uil uil-envelope-alt">

              </i>

            </div>

            {/* PASSWORD */}

            <div className="input_box">

              <input

                type="password"

                placeholder=
                "Enter your password"

                required

                value={password}

                onChange={(e) =>

                  setPassword(
                    e.target.value
                  )

                }

              />

              <i className=
              "uil uil-lock">

              </i>

            </div>

            

            {/* BUTTON */}

            <button

              type="submit"

              className={`

                form_button

                ${loading
                  ? "loadingBtn"
                  : ""
                }

              `}

              disabled={loading}

            >

              {

                loading ? (

                  <>

                    <span className="btnSpinner">

                    </span>

                    Logging in...

                  </>

                ) : (

                  "Login Now"

                )

              }

            </button>

            <p id="messageBox">

              {message}

            </p>

          </form>

          {/* SIGNUP */}

          <div className="login_signup">

            Don't have an account?

            <Link to={'/signup'}>

              Signup

            </Link>

          </div>

        </div>

      </section>

      {/* ───────────────────────────── */}
      {/* POLICY POPUP */}
      {/* ───────────────────────────── */}

      {

        showPopup &&
        policyPopup.length > 0 && (

          <div className="policyOverlay">

            <div className="policyPopup">

              {/* HEADER */}

              <div className="popupHeader">

                <h2>

                  What changed since your last login

                </h2>

                <button

                  className="closePopup"

                  onClick={closePopup}

                >

                  ✕

                </button>

              </div>

              {/* COMPANY TABS */}

              <div className="companyTabs">

                {

                  policyPopup.map(

                    (item, index) => {
                      const cleanDomain = item.company.replace(/^(https?:\/\/)?(www\.)?/, "").split('/')[0];
                      return (

                        <button

                          key={index}

                          className={`

                            companyTab

                            ${

                              selectedCompany
                              === index

                                ? "activeTab"

                                : ""

                            }

                          `}

                          onClick={() =>

                            setSelectedCompany(
                              index
                            )

                          }

                        >

                          <div className="tabMonogramRing">
                            {getMonogram(item.company)}
                          </div>

                          <div className="tabMeta">
                            <span className="tabBrandName">{formatCompanyName(item.company)}</span>
                            <span className="tabDomain">{cleanDomain}</span>
                          </div>

                        </button>

                      );
                    }

                  )

                }

              </div>

              {/* CONTENT */}

              <div className="popupContent">

                <div className="popupContentHeader">
                  <div className="popupBrandWrapper">
                    <div className="popupBrandMonogram">
                      {getMonogram(policyPopup[selectedCompany]?.company)}
                    </div>
                    <div className="popupBrandMeta">
                      <span className="popupBrandTitle">
                        {formatCompanyName(policyPopup[selectedCompany]?.company)}
                      </span>
                      <span className="popupBrandDomain">
                        {policyPopup[selectedCompany]?.company.replace(/^(https?:\/\/)?(www\.)?/, "").split('/')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="popupActionGroup">
                    <span className="aiStatusBadge">
                      ⚡ AI-SCANNED CHANGES
                    </span>
                  </div>
                </div>

                <div className="policyBulletsList">
                  {parseSummaryBullets(policyPopup[selectedCompany]?.summary).map((bullet, i) => (
                    <div key={i} className="policyBulletCard" style={{ transitionDelay: `${i * 60}ms` }}>
                      <span className="bulletIcon">◆</span>
                      <p className="bulletText">{bullet}</p>
                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>

        )

      }

    </>

  );

}

export default Login;