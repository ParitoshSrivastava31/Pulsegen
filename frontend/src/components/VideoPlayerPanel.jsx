import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const buildEditForm = (video) => ({
  title: video?.title || "",
  description: video?.description || "",
  category: video?.category || "general",
  tags: video?.tags?.join(", ") || "",
  visibility: video?.visibility || "private",
  reviewNotes: video?.reviewNotes || "",
  assignedUsers: video?.assignedUsers?.map((user) => user._id || user.id) || []
});

export const VideoPlayerPanel = ({ video, users, canManage, onUpdated, onDeleted }) => {
  const [streamToken, setStreamToken] = useState("");
  const [form, setForm] = useState(() => buildEditForm(video));
  const [message, setMessage] = useState("");
  const viewerOptions = useMemo(
    () => users.filter((user) => user.role === "viewer" || user.role === "editor"),
    [users]
  );

  useEffect(() => {
    setForm(buildEditForm(video));
    setMessage("");
  }, [video]);

  useEffect(() => {
    const issueToken = async () => {
      if (!video || video.status !== "ready") {
        setStreamToken("");
        return;
      }

      try {
        const response = await api.get(`/videos/${video._id}/stream-token`);
        setStreamToken(response.data.token);
      } catch {
        setStreamToken("");
      }
    };

    void issueToken();
  }, [video?._id, video?.status]);

  if (!video) {
    return (
      <section className="panel player-panel">
        <p className="eyebrow">Review</p>
        <h2>Choose a video to inspect</h2>
        <p className="muted">Select an item from the library to review metadata, watch playback, and manage access.</p>
      </section>
    );
  }

  const streamUrl = streamToken ? `${api.defaults.baseURL}/videos/${video._id}/stream?token=${encodeURIComponent(streamToken)}` : "";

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

  const saveChanges = async () => {
    try {
      const response = await api.patch(`/videos/${video._id}`, {
        ...form,
        assignedUsers: form.assignedUsers.join(",")
      });
      setMessage("Video details updated.");
      onUpdated(response.data.video);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update video");
    }
  };

  const deleteCurrentVideo = async () => {
    const confirmed = window.confirm(`Delete "${video.title}"? This also removes the stored file.`);
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/videos/${video._id}`);
      onDeleted(video._id);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete video");
    }
  };

  return (
    <section className="panel player-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Review</p>
          <h2>{video.title}</h2>
        </div>
        <span className={`badge ${video.sensitivity}`}>{video.sensitivity}</span>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <strong>Status</strong>
          <p>{video.status}</p>
        </div>
        <div className="detail-card">
          <strong>Stage</strong>
          <p>{video.processingStage}</p>
        </div>
        <div className="detail-card">
          <strong>Category</strong>
          <p>{video.category}</p>
        </div>
        <div className="detail-card">
          <strong>Uploaded By</strong>
          <p>{video.uploadedBy?.name || "Unknown"}</p>
        </div>
        <div className="detail-card">
          <strong>Visibility</strong>
          <p>{video.visibility}</p>
        </div>
        <div className="detail-card">
          <strong>Assigned Users</strong>
          <p>{video.assignedUsers?.map((user) => user.name).join(", ") || "None"}</p>
        </div>
      </div>

      <p className="muted">{video.description || "No description provided."}</p>
      <p className="muted">
        {video.status === "failed"
          ? video.processingError || "Processing failed before analysis completed."
          : video.sensitivityReason || "Awaiting analysis."}
      </p>

      {video.status === "ready" && streamUrl ? (
        <video className="video-player" controls src={streamUrl} />
      ) : (
        <div className="progress-block">
          <div className="progress-bar">
            <span style={{ width: `${video.processingProgress}%` }} />
          </div>
          <small>{video.processingStage}</small>
        </div>
      )}

      {canManage ? (
        <div className="management-stack">
          <h3>Manage video</h3>
          <div className="two-column-grid">
            <label>
              Title
              <input name="title" value={form.title} onChange={updateField} />
            </label>
            <label>
              Category
              <input name="category" value={form.category} onChange={updateField} />
            </label>
          </div>
          <label>
            Description
            <textarea name="description" rows="3" value={form.description} onChange={updateField} />
          </label>
          <div className="two-column-grid">
            <label>
              Tags
              <input name="tags" value={form.tags} onChange={updateField} />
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
            Review Notes
            <textarea name="reviewNotes" rows="3" value={form.reviewNotes} onChange={updateField} />
          </label>
          <fieldset className="assignments-fieldset">
            <legend>Assigned users</legend>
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
            </div>
          </fieldset>
          {message ? <p className="muted">{message}</p> : null}
          <div className="action-row">
            <button className="primary-button" onClick={saveChanges} type="button">
              Save changes
            </button>
            <button className="danger-button" onClick={deleteCurrentVideo} type="button">
              Delete video
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
};
