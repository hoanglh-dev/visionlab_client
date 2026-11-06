export const isYoutubeUrl = (url: string) => /youtube\.com|youtu\.be/i.test(url);

export const getYoutubeVideoId = (url: string) => {
  const match = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  return match && match[2].length === 11 ? match[2] : null;
};

export const isGoogleDriveUrl = (url: string) => url.includes("drive.google.com");

export const getGoogleDriveEmbedUrl = (url: string) => {
  if (url.includes("/file/d/")) {
    const fileId = url.split("/file/d/")[1].split("/")[0];
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return url;
};

export type EmbedInfo = {
  kind: "youtube" | "drive";
  src: string;
  videoId?: string | null;
  ratio: "video" | "doc";
};

export const getEmbedInfo = (url?: string | null): EmbedInfo | null => {
  if (!url) return null;

  if (isYoutubeUrl(url)) {
    const id = getYoutubeVideoId(url);
    return id
      ? { kind: "youtube", src: `https://www.youtube.com/embed/${id}`, videoId: id, ratio: "video" }
      : null;
  }

  if (isGoogleDriveUrl(url)) {
    return { kind: "drive", src: getGoogleDriveEmbedUrl(url), ratio: "doc" };
  }

  return null;
};

/**
 * URL ảnh chỉ dùng được khi có host hợp lệ VÀ có path thật.
 * Tránh trường hợp dữ liệu kiểu "https://media.visionlab.ai.vn/" (rỗng path).
 */
export const isUsableImageUrl = (url?: string | null): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return parsed.pathname.replace(/\//g, '').length > 0;
  } catch {
    return false;
  }
};
