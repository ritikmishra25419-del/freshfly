import xss from "xss";

// Strips all HTML tags and script content. Our content is plain text.
export const sanitize = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return xss(value.trim(), {
    whiteList: {},
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style"],
  });
};