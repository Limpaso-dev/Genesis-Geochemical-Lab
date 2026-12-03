// Shared animation settings for the public pages.
export const ease = [0.22, 1, 0.36, 1];

// Spread onto a motion element to fade it up when it scrolls into view.
export const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease },
};
