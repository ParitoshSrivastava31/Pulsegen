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
            <div>
              <h3>{video.title}</h3>
              <span className="muted">Updated for collaborative review and playback</span>
            </div>
            <span className={`badge ${video.sensitivity}`}>{video.sensitivity}</span>
          </div>
          <p>{video.description || "No description provided."}</p>
          <div className="meta-grid">
            <span className="meta-chip">Status: {video.status}</span>
            <span className="meta-chip">Progress: {video.processingProgress}%</span>
            <span className="meta-chip">Visibility: {video.visibility}</span>
            <span className="meta-chip">Size: {formatBytes(video.fileSize)}</span>
            <span className="meta-chip">Owner: {video.uploadedBy?.name || "Unknown"}</span>
          </div>
        </button>
      ))}
      {videos.length === 0 ? (
        <div className="empty-state">
          <h3>No videos match the current filters.</h3>
          <p className="muted">Try broadening your search or uploading a new item to populate the workspace.</p>
        </div>
      ) : null}
    </div>
  </section>
);
