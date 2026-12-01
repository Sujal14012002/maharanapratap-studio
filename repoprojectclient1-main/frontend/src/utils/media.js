// Cloudinary URLs are absolute and used as-is.
// Old photos saved on the server disk have relative paths like "/uploads/x.jpg",
// so we prefix them with the backend address (derived from VITE_API_URL).
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const serverOrigin = apiUrl.replace(/\/api\/?$/, "");

export const mediaUrl = (url) => {
  if (!url) return "";
  if (/^(https?:)?\/\//.test(url) || url.startsWith("data:")) return url;
  return `${serverOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
};
