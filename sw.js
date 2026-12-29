self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("push",e=>{const d=e.data?e.data.json():{};e.waitUntil(registration.showNotification(d.title||"ILYA",{body:d.body,icon:"icon-192.png",badge:"icon-192.png",data:d.url}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow(new URL(e.notification.data||"./",registration.scope).href))});
