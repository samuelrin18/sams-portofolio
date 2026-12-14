'use client';

interface DownloadCvButtonProps {
  resumeUrl: string;
  fileName?: string;
}

export default function DownloadCvButton({
  resumeUrl,
  fileName = 'CV_Samuel.pdf',
}: DownloadCvButtonProps) {
  const handleDownloadClick = () => {
    const payload = JSON.stringify({
      eventType: 'DOWNLOAD_CV',
      pagePath: window.location.pathname,
    });

    // Menggunakan fetch keepalive agar request tetap terkirim meski browser langsung mengunduh file
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  };

  return (
    <a
      href={resumeUrl}
      download={fileName}
      onClick={handleDownloadClick}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-7 py-3 font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-400"
    >
      <svg
        xmlns="http://w3.org"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </svg>
      <span>Download CV</span>
    </a>
  );
}
