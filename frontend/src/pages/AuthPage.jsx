import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

const defaultForm = {
  name: "",
  email: "",
  password: "",
  role: "editor",
  organizationId: "DEMO-ORG",
  organizationName: "Demo Organization"
};

export const AuthPage = () => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState("");
  const { login, loading } = useAuth();

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const payload = mode === "register" ? form : { email: form.email, password: form.password };
      await login(payload, mode);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="shell auth-shell">
      <section className="auth-card auth-layout">
        <div className="auth-hero">
          <p className="eyebrow">Pulse Platform</p>
          <h1>Upload, review, and stream video content from one clean workspace.</h1>
          <p className="muted">
            Built for multi-tenant teams that need clear moderation status, fast playback, and simple access control.
          </p>

          <div className="auth-feature-list">
            <div className="feature-chip">Live processing progress</div>
            <div className="feature-chip">Role-based access</div>
            <div className="feature-chip">Secure organization workspaces</div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="toggle-row">
            <button className={mode === "login" ? "active" : ""} type="button" onClick={() => setMode("login")}>
              Login
            </button>
            <button className={mode === "register" ? "active" : ""} type="button" onClick={() => setMode("register")}>
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {mode === "register" ? (
              <>
                <label>
                  Name
                  <input name="name" value={form.name} onChange={updateField} required />
                </label>
                <label>
                  Organization Code
                  <input name="organizationId" value={form.organizationId} onChange={updateField} required />
                </label>
                <label>
                  Organization Name
                  <input name="organizationName" value={form.organizationName} onChange={updateField} required />
                </label>
                <label>
                  Role
                  <select name="role" value={form.role} onChange={updateField}>
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
              </>
            ) : null}

            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={updateField} required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={updateField} required />
            </label>

            {error ? <p className="error-text">{error}</p> : null}

            <button className="primary-button" disabled={loading} type="submit">
              {loading ? "Working..." : mode === "register" ? "Create account" : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
