import { useEffect, useState } from 'react';

export default function SuccessModal({ code, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (code) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [code]);

  if (!code) return null;

  function handleCopy() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      });
    }
  }

  return (
    <div
      className="dash-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dash-modal dash-success-modal" role="dialog" aria-modal="true">
        <div className="dash-success-icon">✓</div>
        <span className="dash-modal-eyebrow">ASSIGNMENT CREATED</span>
        <h2>Your assignment is ready</h2>
        <p>Share this assignment code with your students so they can submit.</p>

        <div className="dash-code-reveal">
          <span>ASSIGNMENT CODE</span>
          <strong>{code}</strong>
          <button
            type="button"
            className="dash-btn-outline"
            onClick={handleCopy}
          >
            {copied ? '✓ Copied' : 'Copy code'}
          </button>
        </div>

        <button type="button" className="dash-btn-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
