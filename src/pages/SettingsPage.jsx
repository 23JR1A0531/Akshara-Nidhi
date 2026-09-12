import React, { useState } from "react";

import {
  User,
  SlidersHorizontal,
  Bell,
  Shield,
  Save,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./SettingsPage.css";

const PROFILE_KEY = "akshara_nidhi_profile";

function readProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);

    if (!saved) {
      return {
        name: "Admin",
        email: "",
        notifications: true,
      };
    }

    const parsed = JSON.parse(saved);

    return {
      name: parsed?.name || "Admin",
      email: parsed?.email || "",
      notifications:
        parsed?.notifications !== undefined
          ? parsed.notifications
          : true,
    };
  } catch {
    return {
      name: "Admin",
      email: "",
      notifications: true,
    };
  }
}

export default function SettingsPage() {
  const profile = readProfile();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [notifications, setNotifications] = useState(
    profile.notifications
  );

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        name: name.trim() || "Admin",
        email: email.trim(),
        notifications,
      })
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  return (
    <div className="settings-page-layout">

      <Sidebar />

      <main className="settings-main">

        <div className="settings-content">

          {/* =================================================
              HEADER
          ================================================= */}

          <section className="settings-header">

            <span className="settings-eyebrow">
              APPLICATION
            </span>

            <h1>
              Settings
            </h1>

            <p>
              Manage your profile and application preferences.
            </p>

          </section>

          {/* =================================================
              PROFILE
          ================================================= */}

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <User size={19} />
              </div>

              <div>
                <h2>
                  Profile
                </h2>

                <p>
                  Basic profile information.
                </p>
              </div>

            </div>

            <div className="settings-form-grid">

              <label>
                <span>
                  Name
                </span>

                <input
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Admin"
                />
              </label>

              <label>
                <span>
                  Email
                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="admin@example.com"
                />
              </label>

            </div>

          </section>

          {/* =================================================
              APPLICATION PREFERENCES
          ================================================= */}

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <SlidersHorizontal size={19} />
              </div>

              <div>
                <h2>
                  Application Preferences
                </h2>

                <p>
                  Configure general application behaviour.
                </p>
              </div>

            </div>

            <div className="settings-option">

              <div>
                <strong>
                  AI certificate extraction
                </strong>

                <span>
                  AI extraction is available during
                  certificate upload.
                </span>
              </div>

              <span className="settings-badge">
                Available
              </span>

            </div>

          </section>

          {/* =================================================
              NOTIFICATIONS
          ================================================= */}

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <Bell size={19} />
              </div>

              <div>
                <h2>
                  Notifications
                </h2>

                <p>
                  Control application notifications.
                </p>
              </div>

            </div>

            <label className="settings-toggle-row">

              <div>
                <strong>
                  Processing notifications
                </strong>

                <span>
                  Show notifications when certificate
                  processing status changes.
                </span>
              </div>

              <input
                type="checkbox"
                checked={notifications}
                onChange={(event) =>
                  setNotifications(
                    event.target.checked
                  )
                }
              />

            </label>

          </section>

          {/* =================================================
              SECURITY
          ================================================= */}

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <Shield size={19} />
              </div>

              <div>
                <h2>
                  Security
                </h2>

                <p>
                  Authentication and security information.
                </p>
              </div>

            </div>

            <div className="settings-security-note">
              Authentication and protected operations
              are handled by the application's backend
              authentication system.
            </div>

          </section>

          {/* =================================================
              SAVE
          ================================================= */}

          <div className="settings-save-area">

            {saved && (
              <span className="settings-saved">
                Settings saved locally.
              </span>
            )}

            <button
              type="button"
              className="settings-save-btn"
              onClick={handleSave}
            >
              <Save size={17} />
              Save Settings
            </button>

          </div>

        </div>

      </main>

    </div>
  );
}