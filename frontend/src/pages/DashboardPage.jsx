import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api, apiBaseUrl } from "../lib/api";
import { connectSocket } from "../lib/socket";
import { UploadPanel } from "../components/UploadPanel";
import { VideoFilters } from "../components/VideoFilters";
import { VideoList } from "../components/VideoList";
import { VideoPlayerPanel } from "../components/VideoPlayerPanel";
import { AdminPanel } from "../components/AdminPanel";

const initialFilters = {
  search: "",
  status: "",
  sensitivity: "",
  visibility: ""
};

export const DashboardPage = () => {
  const { auth, logout } = useAuth();
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [users, setUsers] = useState([]);
  const [organization, setOrganization] = useState(auth.organization);
  const [error, setError] = useState("");

  const isAdmin = auth.user?.role === "admin";
  const canUpload = auth.user?.role === "editor" || auth.user?.role === "admin";
  const canManageSelectedVideo =
    auth.user?.role === "admin" || selectedVideo?.uploadedBy?._id === auth.user?.id;

  const fetchVideos = async (currentFilters = filters) => {
    try {
      const response = await api.get("/videos", { params: currentFilters });
      setVideos(response.data.videos);
      setSelectedVideo((currentSelected) => {
        if (!currentSelected) {
          return response.data.videos[0] || null;
        }

        return (
          response.data.videos.find((video) => video._id === currentSelected._id) ||
          response.data.videos[0] ||
          null
        );
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load videos");
    }
  };

  const fetchUsers = async () => {
    if (!canUpload) {
      setUsers([]);
      return;
    }

    try {
      const response = await api.get("/users");
      setUsers(response.data.users);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load users");
    }
  };

  const fetchOrganization = async () => {
    try {
      const response = await api.get("/organization");
      setOrganization(response.data.organization);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load organization");
    }
  };

  useEffect(() => {
    void fetchVideos(initialFilters);
    void fetchOrganization();
    void fetchUsers();
  }, []);

  useEffect(() => {
    const hasPendingVideos = videos.some((video) => video.status === "uploaded" || video.status === "processing");

    if (!hasPendingVideos) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      void fetchVideos(filters);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [filters, videos]);

  useEffect(() => {
    const socket = connectSocket(auth.token);

    socket.on("video:updated", (update) => {
      setVideos((current) =>
        current.map((video) => (video._id === update._id ? { ...video, ...update } : video))
      );
      setSelectedVideo((current) => (current?._id === update._id ? { ...current, ...update } : current));
    });

    return () => socket.close();
  }, [auth.token]);

  const onFilterChange = (name, value) => {
    const nextFilters = {
      ...filters,
      [name]: value
    };
    setFilters(nextFilters);
    void fetchVideos(nextFilters);
  };

  const onUploaded = (video) => {
    setVideos((current) => [video, ...current]);
    setSelectedVideo(video);
  };

  const onVideoUpdated = (video) => {
    setVideos((current) => current.map((entry) => (entry._id === video._id ? video : entry)));
    setSelectedVideo(video);
  };

  const onVideoDeleted = (videoId) => {
    const nextVideos = videos.filter((video) => video._id !== videoId);
    setVideos(nextVideos);
    setSelectedVideo(nextVideos[0] || null);
  };

  const onUserSave = async (userId, payload) => {
    try {
      await api.patch(`/users/${userId}`, payload);
      await fetchUsers();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update user");
    }
  };

  const onOrganizationSave = async (payload) => {
    try {
      const response = await api.patch("/organization", payload);
      setOrganization(response.data.organization);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update organization");
    }
  };

  const apiUrl = useMemo(() => apiBaseUrl, []);
  const readyVideos = videos.filter((video) => video.status === "ready").length;
  const flaggedVideos = videos.filter((video) => video.sensitivity === "flagged").length;
  const processingVideos = videos.filter((video) => video.status === "processing").length;

  return (
    <div className="shell dashboard-shell">
      <header className="topbar hero-panel">
        <div>
          <p className="eyebrow">Organization</p>
          <h1>{organization?.name || auth.user?.organizationId}</h1>
          <p className="muted">Code: {auth.user?.organizationId}</p>
          <div className="hero-metrics">
            <span className="hero-metric">{videos.length} total videos</span>
            <span className="hero-metric">{processingVideos} in pipeline</span>
            <span className="hero-metric">{readyVideos} ready to stream</span>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="identity-card">
            <strong>{auth.user?.name}</strong>
            <span>
              {auth.user?.role} | {auth.user?.email}
            </span>
          </div>
          <button className="secondary-button" onClick={logout} type="button">
            Log out
          </button>
        </div>
      </header>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total videos</span>
          <strong>{videos.length}</strong>
          <small>Across your accessible workspace library</small>
        </article>
        <article className="stat-card">
          <span>Ready to stream</span>
          <strong>{readyVideos}</strong>
          <small>Processed and available for playback</small>
        </article>
        <article className="stat-card">
          <span>Flagged content</span>
          <strong>{flaggedVideos}</strong>
          <small>Requires review before broader access</small>
        </article>
      </section>

      <div className="dashboard-grid">
        <div className="left-column">
          <UploadPanel canUpload={canUpload} onUploaded={onUploaded} users={users} organization={organization} />
          <VideoFilters filters={filters} onChange={onFilterChange} />
          <VideoList videos={videos} selectedVideoId={selectedVideo?._id} onSelect={setSelectedVideo} />
          <AdminPanel
            visible={isAdmin}
            users={users}
            organization={organization}
            onUserSave={onUserSave}
            onOrganizationSave={onOrganizationSave}
          />
        </div>
        <VideoPlayerPanel
          apiUrl={apiUrl}
          video={selectedVideo}
          users={users}
          canManage={canManageSelectedVideo}
          onUpdated={onVideoUpdated}
          onDeleted={onVideoDeleted}
        />
      </div>
    </div>
  );
};
