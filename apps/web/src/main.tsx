import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import './index.css';

const registerServiceWorker = registerSW({ immediate: true });

if (registerServiceWorker) {
  // تحديثات الخدمة العاملة تُثبَّت تلقائيًا في الخلفية ليظل المرشد يعمل دون اتصال.
  void registerServiceWorker();
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
