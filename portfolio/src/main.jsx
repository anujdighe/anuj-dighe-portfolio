import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/reset.css';
import './styles/index.css';
import App from './App';
import { parseRouteHash } from './utils/hashRoute';

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  const { hash, pathname, search } = window.location;
  if (hash && !parseRouteHash(hash)) {
    window.history.replaceState(null, '', pathname + search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
