import { useState } from "react";
import "./signup.css";
import { Link } from "react-router-dom";

function Signup() {

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = async (e) => {

    e.preventDefault();

    const response = await fetch("http://localhost:8989/authRouter/signup", {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        username,
        email,
        password,
      }),

    });

    const data = await response.json();

    setMessage(data.message);
  };

  return (

    <section className="signup-page">

      <div className="form_container signup_form">

        <h2>Sign Up</h2>

        <form
          className="signup_form_data"
          onSubmit={handleSignup}
        >

          {/* USERNAME */}

          <div className="input_box">

            <input
              type="text"
              placeholder="Enter your name"
              required
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
            />

            <i className="uil uil-user"></i>

          </div>

          {/* EMAIL */}

          <div className="input_box">

            <input
              type="email"
              placeholder="Enter your email"
              required
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

            <i className="uil uil-envelope-alt"></i>

          </div>

          {/* PASSWORD */}

          <div className="input_box">

            <input
              type="password"
              placeholder="Create password"
              required
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

            <i className="uil uil-lock"></i>

          </div>

          {/* BUTTON */}

          <button
            type="submit"
            className="form_button"
          >
            Create Account
          </button>

        </form>

        <p>{message}</p>

        <div className="login_signup">

          Already have an account?

          <Link to={'/login'}>
            Login
          </Link>

        </div>

      </div>

    </section>
  );
}

export default Signup;