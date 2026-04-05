import { useMemo, useState } from "react";
import { api } from "../lib/api";

const createInitialForm = (organization) => ({
  title: "",
  description: "",
  category: "general",
  tags: "",
  visibility: organization?.settings?.defaultVisibility || "private",
  assignedUsers: []
});

export const UploadPanel = ({ canUpload, onUploaded, users, organization }) => {
  const [form, setForm] = useState(() => createInitialForm(organization));
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState("");

  const viewerOptions = useMemo(
    () => users.filter((user) => user.role === "viewer" || user.role === "editor"),
    [users]
  );

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const toggleAssignedUser = (userId) => {
    setForm((current) => ({
      ...current,
      assignedUsers: current.assignedUsers.includes(userId)
        ? current.assignedUsers.filter((value) => value !== userId)
        : [...current.assignedUsers, userId]
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage("Choose a video file before uploading.");
      return;
    }

    setMessage("");
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        payload.append(key, value.join(","));
      } else {
        payload.append(key, value);
      }
    });
    payload.append("video", file);

    try {
      const response = await api.post("/videos/upload", payload, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
        onUploadProgress: (progressEvent) => {
          const total = progressEvent.total || 1;
          setUploadProgress(Math.round((progressEvent.loaded / total) * 100));
        }
      });

      setForm(createInitialForm(organization));
      setFile(null);
      setUploadProgress(0);
      setMessage("Upload complete. Processing has started.");
      onUploaded(response.data.video);
    } catch (error) {
      setMessage(error.response?.data?.message || "Upload failed");
    }
  };

  if (!canUpload) {
    return (
      <section className="panel">
        <p className="eyebrow">Upload</p>
        <h2>Upload access</h2>
        <p className="muted">Your current role is read-only. Editors and admins can upload new videos.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Upload</p>
          <h2>Add a new video</h2>
          <p className="muted">Attach metadata, set visibility, and route access before the processing pipeline begins.</p>
        </div>
        <span className="pill">Editors and admins</span>
      </div>

      <form className="upload-form" onSubmit={submit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={updateField} required />
        </label>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={updateField} rows="3" />
        </label>
        <div className="two-column-grid">
          <label>
            Category
            <input name="category" value={form.category} onChange={updateField} />
          </label>
          <label>
            Visibility
            <select name="visibility" value={form.visibility} onChange={updateField}>
              <option value="private">Private</option>
              <option value="organization">Organization</option>
            </select>
          </label>
        </div>
        <label>
          Tags
          <input name="tags" value={form.tags} onChange={updateField} placeholder="promo, launch, internal" />
        </label>
        <fieldset className="assignments-fieldset">
          <legend>Assign viewers/editors</legend>
          <div className="checkbox-grid">
            {viewerOptions.map((user) => (
              <label className="checkbox-row" key={user.id}>
                <input
                  checked={form.assignedUsers.includes(user.id)}
                  onChange={() => toggleAssignedUser(user.id)}
                  type="checkbox"
                />
                <span>
                  {user.name} | {user.role}
                </span>
              </label>
            ))}
            {viewerOptions.length === 0 ? <p className="muted">Add team members to start assigning access.</p> : null}
          </div>
        </fieldset>
        <label>
          Video File
          <input
            type="file"
            accept="video/mp4,video/webm,video/ogg,video/quicktime,.mov"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            required
          />
        </label>

        {uploadProgress > 0 ? (
          <div className="progress-block">
            <div className="progress-bar">
              <span style={{ width: `${uploadProgress}%` }} />
            </div>
            <small>{uploadProgress}% uploaded</small>
          </div>
        ) : null}

        {message ? <p className="muted">{message}</p> : null}

        <button className="primary-button" type="submit">
          Upload video
        </button>
      </form>
    </section>
  );
};
