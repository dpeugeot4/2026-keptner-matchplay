// SandBandit.com push notifications (runs in the background, even when the app is closed).
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyA1QJ9OqFcHuOjuB1fTHfvI-_1fPL8B89s",
  authDomain: "sandbandit.firebaseapp.com",
  projectId: "sandbandit",
  messagingSenderId: "837264390348",
  appId: "1:837264390348:web:59cd96cf6aee3c5bdbea69"
});

const messaging = firebase.messaging();
const COUNT_URL = '/__sbcount';

async function bumpCount() {
  const cache = await caches.open('sb-badge');
  const hit = await cache.match(COUNT_URL);
  const n = (hit ? parseInt(await hit.text(), 10) || 0 : 0) + 1;
  await cache.put(COUNT_URL, new Response(String(n)));
  return n;
}

// Data-only messages: we show the banner ourselves and update the icon number.
messaging.onBackgroundMessage(async (payload) => {
  const d = (payload && payload.data) || {};
  await self.registration.showNotification(d.title || 'SandBandit.com', {
    body: d.body || '',
    icon: '/sandbandit-logo.png',
    tag: d.tag || undefined,
    data: { url: d.url || 'https://sandbandit.com/' }
  });
  try {
    const n = await bumpCount();
    if (self.navigator && self.navigator.setAppBadge) await self.navigator.setAppBadge(n);
  } catch (e) {}
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || 'https://sandbandit.com/';
  event.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.indexOf('sandbandit.com') !== -1 && 'focus' in w) return w.focus();
    }
    if (clients.openWindow) return clients.openWindow(url);
  })());
});
