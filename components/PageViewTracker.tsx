'use client';

import { useEffect, useRef } from 'react';

export default function PageViewTracker() {
  const hasTracked = useRef(false);

  useEffect(() => {
    // Mencegah pencatatan ganda (double log) akibat React Strict Mode di development
    if (hasTracked.current) return;
    hasTracked.current = true;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'PAGE_VIEW',
        pagePath: window.location.pathname,
      }),
    }).catch(() => {});
  }, []);

  return null;
}
