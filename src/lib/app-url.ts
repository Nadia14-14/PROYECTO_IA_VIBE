export function publicAppUrl(path: string) {
  return new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, window.location.origin).href;
}