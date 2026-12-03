import { useEffect, useState } from 'react';
import { downloadScorecardPng } from '../lib/shareImage';
import type { ArcadeSummary } from '../lib/storage';

interface ShareModalProps {
  open: boolean;
  scorecardText: string;
  summary: ArcadeSummary;
  onClose: () => void;
  onCopied: (ok: boolean, customMessage?: string) => void;
}

export function ShareModal({
  open,
  scorecardText,
  summary,
  onClose,
  onCopied,
}: ShareModalProps) {
  const [copying, setCopying] = useState(false);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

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

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `Daily Arcade #${summary.dayNumber}`,
        text: scorecardText,
      });
      onClose();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        await handleCopy();
      }
    }
  };

  const handleSaveImage = () => {
    const ok = downloadScorecardPng(summary);
    onCopied(ok, ok ? 'Scorecard image saved.' : 'Could not render scorecard image.');
    onClose();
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
        <p id="modalSub">Copy or share today’s spoiler-free results.</p>
        <div className="share-box tabular" id="sharePreview">
          {scorecardText}
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn" onClick={handleSaveImage}>
            Save Image
          </button>
          {canNativeShare ? (
            <button type="button" className="btn primary" onClick={handleNativeShare}>
              Share
            </button>
          ) : null}
          <button
            type="button"
            className={`btn${canNativeShare ? '' : ' primary'}`}
            onClick={handleCopy}
            disabled={copying}
          >
            Copy Result
          </button>
        </div>
      </div>
    </div>
  );
}
