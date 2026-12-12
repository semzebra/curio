import { useEffect, useState, useSyncExternalStore } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { createUpdater, type UpdateState, type Updater } from './updates';

type InstallPrompt = Event & { prompt: () => Promise<unknown> };

let updater: Updater | undefined;

export function registerServiceWorker() {
  // sem recarga automática: a versão nova só entra quando o adulto pedir (ver updates.ts)
  updater = createUpdater(registerSW, {
    now: () => Date.now(),
    onVisible: (callback) =>
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') callback();
      }),
    every: (ms, callback) => void window.setInterval(callback, ms),
    onTakeover: (callback) =>
      navigator.serviceWorker?.addEventListener('controllerchange', callback, { once: true }),
    reload: () => window.location.reload(),
  });
}

const idle: UpdateState = { ready: false, checking: false };
const subscribe = (listener: () => void) => updater?.subscribe(listener) ?? (() => {});
const snapshot = () => updater?.get() ?? idle;

/** Versão nova do app: se há, e como procurar e aplicar. */
export function useUpdate() {
  const update = useSyncExternalStore(subscribe, snapshot);
  return {
    update,
    checkUpdate: () => void updater?.check(),
    applyUpdate: () => updater?.apply(),
  };
}

export function useAppStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(false);
  const [persisted, setPersisted] = useState<boolean>();
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
  const installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches;

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const capture = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('beforeinstallprompt', capture);
    navigator.serviceWorker?.ready.then(() => setOfflineReady(true));
    navigator.storage?.persist?.().then(setPersisted);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('beforeinstallprompt', capture);
    };
  }, []);

  const install = installPrompt
    ? async () => {
        await installPrompt.prompt();
        setInstallPrompt(undefined);
      }
    : undefined;

  return { online, offlineReady, persisted, installed, install };
}
