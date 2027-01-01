// Service worker: a small script the browser keeps running in the background.
// Its only job is to show reminders. It does not cache pages, so the app is never stale.

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "Rumo ao TI", {
      body: data.body || "",
      icon: "/icon-192.png",
      tag: "daily-goal", // A new reminder replaces the old one instead of piling up.
      data: { url: data.url || "/dashboard" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((windows) => {
      const open = windows.find((client) => "focus" in client);
      return open ? open.navigate(url).then((client) => client && client.focus()) : self.clients.openWindow(url);
    }),
  );
});
