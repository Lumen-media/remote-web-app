// PWA Service Worker registration - manual approach for GitHub Pages
export async function registerSW() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register(
        '/remote-web-app/sw.js',
        { scope: '/remote-web-app/' }
      );

      // Update handle
      registration.addEventListener('updatefound', () => {
        const installingWorker = registration.installing;
        if (installingWorker) {
          installingWorker.addEventListener('statechange', () => {
            if (installingWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                // New content is available; refresh the page
                window.dispatchEvent(new Event('sw:updated'));
              }
            }
          });
        }
      });
    } catch (error) {
      console.error('SW registration failed:', error);
    }
  }
}

// Register immediately if called
if (import.meta.env.DEV === false) {
  registerSW();
}