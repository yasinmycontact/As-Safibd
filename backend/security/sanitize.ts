import DOMPurify from "isomorphic-dompurify";

/**
 * Sanitizes rich HTML content (Node.js runtime only — do not import in Edge middleware).
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "em",
      "ul",
      "ol",
      "li",
      "h2",
      "h3",
      "h4",
      "a",
    ],
    ALLOWED_ATTR: ["href", "target", "rel"],
  });
}
