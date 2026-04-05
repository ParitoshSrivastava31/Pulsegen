const formatBytes = (bytes) => {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const VideoList = ({ videos, selectedVideoId, onSelect }) => (
  <section className="panel">
    <div className="panel-header">
      <div>
        <p className="eyebrow">Library</p>
        <h2>Uploaded videos</h2>
      </div>
      <span className="pill">{videos.length} items</span>
    </div>

    <div className="video-list">
      {videos.map((video) => (
        <button
          key={video._id}
          className={`video-card ${selectedVideoId === video._id ? "selected" : ""}`}
          onClick={() => onSelect(video)}
          type="button"
        >
          <div className="video-card-top">
            <h3>{video.title}</h3>
            <span className={`badge ${video.sensitivity}`}>{video.sensitivity}</span>
          </div>
          <p>{video.description || "No description provided."}</p>
          <div className="meta-stack">
            <span>Status: {video.status}</span>
            <span>Progress: {video.processingProgress}%</span>
            <span>Visibility: {video.visibility}</span>
            <span>Size: {formatBytes(video.fileSize)}</span>
            <span>Owner: {video.uploadedBy?.name || "Unknown"}</span>
          </div>
        </button>
      ))}
      {videos.length === 0 ? <p className="muted">No videos match the current filters.</p> : null}
    </div>
  </section>
);
