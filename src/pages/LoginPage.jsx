import { useState } from "react";
import "../App.css";

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      setShowComingSoon(true);
      return;
    }

    localStorage.setItem(
      "akshara_nidhi_logged_in",
      "true"
    );

    window.location.href = "/dashboard";
  };

  return (
    <div className="container">

      <div className={`auth-layout ${isRegister ? "register-mode" : ""}`}>

        {/* FORM SECTION */}
        <div className="form-box">
          <div className="form-content">

            <h1>📜 Akshara Nidhi</h1>

            <p className="subtitle">
              {isRegister
                ? "Create your account"
                : "Manage your certificates with AI"}
            </p>

            <div className="gold-line"></div>

            {!isRegister ? (
              <div className="form-area">

                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                />

                <button
                  className="primary-button"
                  onClick={handleLogin}
                >
                  Login
                </button>

                <p className="switch-text">
                  Don't have an account?{" "}
                  <span
                    onClick={() =>
                      setIsRegister(true)
                    }
                  >
                    Register
                  </span>
                </p>

              </div>
            ) : (
              <div className="form-area register-form">

                <input
                  type="text"
                  placeholder="Full Name"
                />

                <input
                  type="tel"
                  placeholder="Phone Number"
                />

                <select defaultValue="">
                  <option value="" disabled>
                    Select Gender
                  </option>

                  <option value="Male">
                    Male
                  </option>

                  <option value="Female">
                    Female
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>

                <input
                  type="email"
                  placeholder="Email Address"
                />

                <input
                  type="password"
                  placeholder="Password"
                />

                <input
                  type="password"
                  placeholder="Confirm Password"
                />

                <button
                  className="primary-button"
                  onClick={() =>
                    setShowComingSoon(true)
                  }
                >
                  Register
                </button>

                <p className="switch-text">
                  Already have an account?{" "}
                  <span
                    onClick={() =>
                      setIsRegister(false)
                    }
                  >
                    Login
                  </span>
                </p>

              </div>
            )}

          </div>
        </div>

        {/* AI DATA EXTRACTION ANIMATION */}
        <div className="document-box">

          <div className="document-content">

            <div className="extraction-animation">

              {/* Certificate */}
              <div className="animated-certificate">

                <div className="cert-heading">
                  CERTIFICATE
                </div>

                <div className="cert-line"></div>

                <div className="cert-line medium"></div>

                <div className="cert-line short"></div>

                <div className="cert-seal">
                  ★
                </div>

              </div>

              {/* AI Scanner */}
              <div className="ai-scanner">
                <span>AI</span>
              </div>

              {/* Extracted Data */}
              <div className="data-card">

                <div className="data-row">
                  <span>Name</span>
                  <b>Yamuna</b>
                </div>

                <div className="data-row">
                  <span>Course</span>
                  <b>AWS</b>
                </div>

                <div className="data-row">
                  <span>Date</span>
                  <b>2026</b>
                </div>

              </div>

              {/* Excel Sheet */}
              <div className="excel-sheet">

                <div className="excel-title">
                  Excel
                </div>

                <div className="excel-row header">
                  <span>Name</span>
                  <span>Course</span>
                </div>

                <div className="excel-row">
                  <span>Shivani</span>
                  <span>AWS</span>
                </div>

                <div className="excel-row">
                  <span>Yamuna</span>
                  <span>AI</span>
                </div>

              </div>

            </div>

            <h2>
              AI Data Extraction
            </h2>

            <p>
              Upload certificates and let AI automatically
              extract important details into structured Excel data.
            </p>

            <div className="processing-status">

              <span className="status-dot"></span>

              <span>
                AI Extracting Certificate Data...
              </span>

            </div>

            <div className="feature-tags">
              <span>AI Extraction</span>
              <span>Auto Excel</span>
              <span>Smart Data</span>
            </div>

          </div>

        </div>

      </div>

      {showComingSoon && (
        <div className="coming-soon-overlay">

          <div className="coming-soon-box">

            <div className="coming-soon-icon">
              🚀
            </div>

            <h2>
              Feature Coming Soon
            </h2>

            <p>
              Authentication feature is currently under development.
            </p>

            <button
              onClick={() =>
                setShowComingSoon(false)
              }
            >
              Okay
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default LoginPage;