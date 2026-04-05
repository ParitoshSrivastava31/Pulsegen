const flaggedKeywords = ["violence", "weapon", "blood", "nsfw", "explicit", "fight"];

export const determineSensitivity = ({ title = "", description = "", tags = [], category = "" }) => {
  const haystack = `${title} ${description} ${category} ${tags.join(" ")}`.toLowerCase();
  return flaggedKeywords.some((keyword) => haystack.includes(keyword)) ? "flagged" : "safe";
};
