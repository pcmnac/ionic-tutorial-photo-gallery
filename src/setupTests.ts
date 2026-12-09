import '@testing-library/jest-dom/vitest';

// jsdom has no matchMedia, which Ionic uses.
window.matchMedia =
  window.matchMedia ||
  (() =>
    ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
    }) as unknown as MediaQueryList);
