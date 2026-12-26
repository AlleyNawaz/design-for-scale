/** Educational starter. You implement createUrlShortener. */
export function isSafeHttpUrl(raw) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createUrlShortener(_now = () => Date.now()) {
  return {
    shorten() {
      throw new Error('NOT_IMPLEMENTED: shorten');
    },
    resolve() {
      throw new Error('NOT_IMPLEMENTED: resolve');
    },
  };
}
