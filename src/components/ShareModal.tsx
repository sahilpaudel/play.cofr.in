import { useEffect, useState } from 'react';

interface ShareModalProps {
  open: boolean;
  scorecardText: string;
  onClose: () => void;
  onCopied: (ok: boolean) => void;
}

export function ShareModal({ open, scorecardText, onClose, onCopied }: ShareModalProps) {
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCopy = async () => {
    if (copying) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(scorecardText);
      onCopied(true);
    } catch {
      onCopied(false);
    } finally {
      setCopying(false);
      onClose();
    }
  };

  return (
    <div
      className={`modal${open ? ' show' : ''}`}
      id="shareModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog">
        <h3 id="modalTitle">Daily Scorecard</h3>
        <p id="modalSub">Copy or share today’s results.</p>
        <div className="share-box tabular" id="sharePreview">
          {scorecardText}
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn primary" onClick={handleCopy} disabled={copying}>
            Copy Result
          </button>
        </div>
      </div>
    </div>
  );
}
