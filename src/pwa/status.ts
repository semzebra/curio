import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

type InstallPrompt = Event & { prompt: () => Promise<unknown> };

export function registerServiceWorker() {
  // sem recarga automática: a versão nova só entra quando o app for fechado
  registerSW({ immediate: true });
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
