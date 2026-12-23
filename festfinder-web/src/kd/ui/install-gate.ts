/** Whether this window is the installed app, with none of the install sheet's code (ui/install.tsx). */

/** Set by runtime/pwa.ts on `appinstalled`, cleared by the head's line when Chrome offers to install again. */
export const INSTALLED_KEY = 'ff:installed';

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export function isInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  try { if (matchMedia('(display-mode: standalone)').matches) return true; } catch { /* no matchMedia */ }
  if ((navigator as Navigator & { standalone?: boolean }).standalone) return true;
  // Installed from this browser (Chrome's appinstalled): its tabs stop offering it.
  if (read(INSTALLED_KEY) === '1') return true;
  return new URLSearchParams(location.search).get('source') === 'app';
}
