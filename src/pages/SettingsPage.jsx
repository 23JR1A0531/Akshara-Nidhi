import React, {
  useState,
} from "react";

import {
  User,
  SlidersHorizontal,
  Bell,
  Shield,
  Save,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./SettingsPage.css";

export default function SettingsPage() {
  const [name, setName] =
    useState("Admin");

  const [email, setEmail] =
    useState("");

  const [notifications, setNotifications] =
    useState(true);

  const [saved, setSaved] =
    useState(false);

  const handleSave = () => {
    localStorage.setItem(
      "akshara_nidhi_profile",
      JSON.stringify({
        name,
        email,
        notifications,
      })
    );

    setSaved(true);

    setTimeout(
      () => setSaved(false),
      2500
    );
  };

  return (
    <div className="settings-page-layout">

      <Sidebar />

      <main className="settings-main">

        <div className="settings-content">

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

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <User size={19} />
              </div>

              <div>
                <h2>Profile</h2>
                <p>
                  Basic profile information.
                </p>
              </div>

            </div>

            <div className="settings-form-grid">

              <label>
                <span>Name</span>

                <input
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                <span>Email</span>

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  placeholder="admin@example.com"
                />
              </label>

            </div>

          </section>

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
                  Automatic AI extraction
                </strong>

                <span>
                  This will be connected to the backend
                  extraction service later.
                </span>
              </div>

              <span className="settings-badge">
                Backend Ready
              </span>

            </div>

          </section>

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

          <section className="settings-section">

            <div className="settings-section-heading">

              <div className="settings-section-icon">
                <Shield size={19} />
              </div>

              <div>
                <h2>Security</h2>

                <p>
                  Authentication and security settings.
                </p>
              </div>

            </div>

            <div className="settings-security-note">
              Real authentication and security
              controls will be connected when the
              backend authentication system is implemented.
            </div>

          </section>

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