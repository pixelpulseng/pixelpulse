/**
 * Message for when the device backend can't start, usually because the
 * Nonolith Connect daemon can't be reached.
 *
 * In browsers without WebUSB (Firefox, Safari) the daemon is only an
 * automatic fallback, so most visitors who see this have never heard of it:
 * lead with the browser requirement and the hardware-free simulator.
 */

import { backend, webusbSupported } from './dataserver.js';

export const CONNECT_URL = 'https://github.com/pixelpulseng/connect-rs';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.append(...children);
  return e;
}

function link(text: string, href: string): HTMLAnchorElement {
  const a = el('a', text);
  a.href = href;
  return a;
}

/** Link to a backend of the main UI; reloads, since the backend binds at load. */
function backendLink(text: string, flag: string): HTMLAnchorElement {
  const a = link(text, `pixelpulse.html#${flag}`);
  a.addEventListener('click', (e) => {
    if (a.pathname !== location.pathname) return;
    e.preventDefault();
    location.hash = flag;
    location.reload();
  });
  return a;
}

/** Replace `container`'s contents with the connect-failure message. */
export function renderConnectFailure(container: HTMLElement, heading: 'h1' | 'h2' = 'h1'): void {
  const daemon = () => link('Nonolith Connect', CONNECT_URL);

  const fallback = backend.kind === 'webusb' || (backend.kind === 'websocket' && backend.fallback);
  if (fallback && !webusbSupported()) {
    container.replaceChildren(
      el(heading, 'This browser can’t access USB devices'),
      el('p', 'Pixelpulse talks to the device over WebUSB, which Firefox and Safari ',
        'don’t support. Open this page in Chrome, Edge, or another ',
        'Chromium-based browser.'),
      el('p', 'No hardware? Try the ', backendLink('simulator', 'sim'),
        ' — it runs in any browser.'),
      el('p', 'To use this browser with a device, run the ', daemon(),
        ' daemon on this computer and reload.'),
    );
    return;
  }

  if (backend.kind === 'webusb') {
    container.replaceChildren(
      el(heading, 'WebUSB is unavailable'),
      el('p', 'This browser supports WebUSB but refused to start it (see the ',
        'browser console). Try reloading, or use the ', backendLink('simulator', 'sim'), '.'),
    );
    return;
  }

  const host = backend.kind === 'websocket' ? backend.host : 'localhost:9003';
  container.replaceChildren(
    el(heading, 'Nonolith Connect not found'),
    el('p', 'No daemon answered at ', el('code', host), '. Start ', daemon(),
      ' and reload.'),
  );
}
