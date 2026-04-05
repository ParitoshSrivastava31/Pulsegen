export const canManageVideo = (user, video) => {
  if (!user || !video) {
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  return String(video.uploadedBy) === String(user._id);
};

export const canViewVideo = (user, video) => {
  if (!user || !video) {
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  if (String(video.uploadedBy) === String(user._id)) {
    return true;
  }

  if (video.visibility === "organization" && user.role !== "viewer") {
    return true;
  }

  return (video.assignedUsers || []).some((assignedUserId) => String(assignedUserId) === String(user._id));
};

export const buildAccessibleVideoFilter = (user) => {
  const baseFilter = { organizationId: user.organizationId };

  if (user.role === "admin") {
    return baseFilter;
  }

  return {
    ...baseFilter,
    $or: [
      { uploadedBy: user._id },
      { assignedUsers: user._id },
      ...(user.role === "editor" ? [{ visibility: "organization" }] : [])
    ]
  };
};
