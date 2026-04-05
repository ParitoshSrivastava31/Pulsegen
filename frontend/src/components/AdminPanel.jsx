import { useEffect, useState } from "react";

const roleOptions = ["viewer", "editor", "admin"];

export const AdminPanel = ({
  visible,
  users,
  organization,
  onUserSave,
  onOrganizationSave
}) => {
  const [settings, setSettings] = useState({
    name: "",
    defaultVisibility: "private",
    maxVideoSizeMb: 200,
    requireAssignmentsForViewers: true,
    reviewNotesEnabled: true
  });

  useEffect(() => {
    if (!organization) {
      return;
    }

    setSettings({
      name: organization.name,
      defaultVisibility: organization.settings.defaultVisibility,
      maxVideoSizeMb: organization.settings.maxVideoSizeMb,
      requireAssignmentsForViewers: organization.settings.requireAssignmentsForViewers,
      reviewNotesEnabled: organization.settings.reviewNotesEnabled
    });
  }, [organization]);

  if (!visible) {
    return null;
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Team and settings</h2>
          <p className="muted">Manage people, upload limits, and default workspace behavior.</p>
        </div>
        <span className="pill">Admin only</span>
      </div>

      <div className="admin-grid">
        <div className="management-stack">
          <h3>Team members</h3>
          <div className="table-like">
            {users.map((user) => (
              <div className="user-row" key={user.id}>
                <div>
                  <strong>{user.name}</strong>
                  <p className="muted">{user.email}</p>
                </div>
                <label>
                  Role
                  <select defaultValue={user.role} onChange={(event) => onUserSave(user.id, { role: event.target.value })}>
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="checkbox-row">
                  <input
                    defaultChecked={user.isActive}
                    onChange={(event) => onUserSave(user.id, { isActive: event.target.checked })}
                    type="checkbox"
                  />
                  <span>Active</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="management-stack">
          <h3>Organization settings</h3>
          <label>
            Workspace name
            <input
              name="name"
              value={settings.name}
              onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))}
            />
          </label>
          <label>
            Default visibility
            <select
              name="defaultVisibility"
              value={settings.defaultVisibility}
              onChange={(event) =>
                setSettings((current) => ({ ...current, defaultVisibility: event.target.value }))
              }
            >
              <option value="private">Private</option>
              <option value="organization">Organization</option>
            </select>
          </label>
          <label>
            Max upload size (MB)
            <input
              name="maxVideoSizeMb"
              type="number"
              value={settings.maxVideoSizeMb}
              onChange={(event) =>
                setSettings((current) => ({ ...current, maxVideoSizeMb: Number(event.target.value) }))
              }
            />
          </label>
          <label className="checkbox-row">
            <input
              checked={settings.requireAssignmentsForViewers}
              onChange={(event) =>
                setSettings((current) => ({ ...current, requireAssignmentsForViewers: event.target.checked }))
              }
              type="checkbox"
            />
            <span>Require assignments for viewers</span>
          </label>
          <label className="checkbox-row">
            <input
              checked={settings.reviewNotesEnabled}
              onChange={(event) =>
                setSettings((current) => ({ ...current, reviewNotesEnabled: event.target.checked }))
              }
              type="checkbox"
            />
            <span>Enable review notes</span>
          </label>
          <button className="primary-button" onClick={() => onOrganizationSave(settings)} type="button">
            Save organization settings
          </button>
        </div>
      </div>
    </section>
  );
};
