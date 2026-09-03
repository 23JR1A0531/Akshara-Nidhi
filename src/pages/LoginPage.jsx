import { useState } from "react";
import "../App.css";

const API_BASE_URL = "http://127.0.0.1:5000";

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  // =========================
  // LOGIN
  // =========================
  const handleLogin = async (event) => {
    event.preventDefault();

    setMessage("");

    if (!loginEmail.trim() || !loginPassword.trim()) {
      showMessage("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Login failed.");
        return;
      }

      // Save authentication details
      localStorage.setItem("akshara_nidhi_token", data.token);
      localStorage.setItem(
        "akshara_nidhi_user_id",
        String(data.user_id)
      );
      localStorage.setItem("akshara_nidhi_name", data.name);
      localStorage.setItem("akshara_nidhi_email", data.email);
      localStorage.setItem("akshara_nidhi_role", data.role);
      localStorage.setItem("akshara_nidhi_logged_in", "true");

      showMessage("Login successful! Redirecting...", "success");

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 500);
    } catch (error) {
      console.error("Login error:", error);

      showMessage(
        "Cannot connect to backend. Please make sure Flask server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // REGISTER
  // =========================
  const handleRegister = async (event) => {
    event.preventDefault();

    setMessage("");

    if (
      !registerName.trim() ||
      !registerEmail.trim() ||
      !registerPassword.trim() ||
      !confirmPassword.trim()
    ) {
      showMessage("Please fill all required fields.");
      return;
    }

    if (registerPassword !== confirmPassword) {
      showMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: registerName.trim(),
          email: registerEmail.trim(),
          password: registerPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Registration failed.");
        return;
      }

      showMessage(
        "Registration successful! You can now login.",
        "success"
      );

      // Clear registration fields
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setConfirmPassword("");

      // Switch to login
      setTimeout(() => {
        setIsRegister(false);
        setMessage("");
      }, 1000);
    } catch (error) {
      console.error("Registration error:", error);

      showMessage(
        "Cannot connect to backend. Please make sure Flask server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">

      <div className={`auth-layout ${isRegister ? "register-mode" : ""}`}>

        {/* =========================
            FORM SECTION
        ========================== */}
        <div className="form-box">

          <div className="form-content">

            <h1>📜 Akshara Nidhi</h1>

            <p className="subtitle">
              {isRegister
                ? "Create your account"
                : "Manage your certificates with AI"}
            </p>

            <div className="gold-line"></div>

            {/* =========================
                MESSAGE
            ========================== */}
            {message && (
              <div
                style={{
                  marginBottom: "15px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  background:
                    messageType === "success"
                      ? "#e8f7ee"
                      : "#fdecec",
                  color:
                    messageType === "success"
                      ? "#197a3d"
                      : "#b42318",
                  border:
                    messageType === "success"
                      ? "1px solid #a6dfba"
                      : "1px solid #f3b4b0",
                }}
              >
                {message}
              </div>
            )}

            {/* =========================
                LOGIN FORM
            ========================== */}
            {!isRegister ? (

              <form
                className="form-area"
                onSubmit={handleLogin}
              >

                <input
                  type="email"
                  placeholder="Email Address"
                  value={loginEmail}
                  onChange={(e) =>
                    setLoginEmail(e.target.value)
                  }
                  disabled={loading}
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) =>
                    setLoginPassword(e.target.value)
                  }
                  disabled={loading}
                />

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>

                <p className="switch-text">
                  Don't have an account?{" "}

                  <span
                    onClick={() => {
                      if (!loading) {
                        setIsRegister(true);
                        setMessage("");
                      }
                    }}
                  >
                    Register
                  </span>
                </p>

              </form>

            ) : (

              /* =========================
                  REGISTER FORM
              ========================== */

              <form
                className="form-area register-form"
                onSubmit={handleRegister}
              >

                <input
                  type="text"
                  placeholder="Full Name"
                  value={registerName}
                  onChange={(e) =>
                    setRegisterName(e.target.value)
                  }
                  disabled={loading}
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={registerEmail}
                  onChange={(e) =>
                    setRegisterEmail(e.target.value)
                  }
                  disabled={loading}
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={registerPassword}
                  onChange={(e) =>
                    setRegisterPassword(e.target.value)
                  }
                  disabled={loading}
                />

                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  disabled={loading}
                />

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </button>

                <p className="switch-text">
                  Already have an account?{" "}

                  <span
                    onClick={() => {
                      if (!loading) {
                        setIsRegister(false);
                        setMessage("");
                      }
                    }}
                  >
                    Login
                  </span>
                </p>

              </form>
            )}

          </div>
        </div>

        {/* =========================
            AI DATA EXTRACTION
        ========================== */}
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
                  <span>sri lakshmi</span>
                  <span>AI</span>
                </div>

              </div>

            </div>

            <h2>AI Data Extraction</h2>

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
    </div>
  );
}

export default LoginPage;