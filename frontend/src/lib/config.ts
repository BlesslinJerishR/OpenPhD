export const apiBaseUrl = 'http://localhost:4000/api';
export const backendOrigin = 'http://localhost:4000';
export const appName = 'OpenPhD';
export const appTagline = 'Publish research on your own authority';

export function assetUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${backendOrigin}${path}`;
}
