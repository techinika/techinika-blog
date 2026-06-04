importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function () {
  return self.clients.claim();
});

firebase.initializeApp({
  apiKey: "AIzaSyAD8g5wAUfH9sUF11Y-x-c1d5GL1TBlQQ8",
  authDomain: "techinika-blog.firebaseapp.com",
  projectId: "techinika-blog",
  storageBucket: "techinika-blog.firebasestorage.app",
  messagingSenderId: "848939837471",
  appId: "1:848939837471:web:74e1d094695800a7b73aa9",
  measurementId: "G-PTWCNSD05Y",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/techinika.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
