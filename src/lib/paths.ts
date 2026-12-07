export function withBase(path: string, base = import.meta.env.BASE_URL): string {
  if (path === '' || path === '/') return base.replace(/\/?$/, '/');
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
}

export function googleMapsSearchUrl(address: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address);
}

