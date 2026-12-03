import type { ArcadeSummary } from './storage';

/**
 * Renders a crisp 1080x1080 shareable PNG scorecard using Canvas2D
 * with zero external libraries.
 */
export function downloadScorecardPng(summary: ArcadeSummary): boolean {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1140;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top accent glow
  const grad = ctx.createRadialGradient(540, 120, 40, 540, 120, 560);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 600);

  // Main Card Container
  ctx.fillStyle = '#121824';
  roundRect(ctx, 56, 56, 968, 1028, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand Badge
  ctx.fillStyle = '#10b981';
  roundRect(ctx, 104, 106, 56, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#042f2e';
  ctx.font = '800 30px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', 132, 135);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '800 34px Inter, system-ui, sans-serif';
  ctx.fillText('Daily Arcade', 178, 124);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(`Game #${summary.dayNumber} · ${summary.dateKey}`, 178, 156);

  // Right Solved Pill
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  roundRect(ctx, 760, 108, 216, 52, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.font = '800 24px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${summary.solvedToday} / 5 SOLVED`, 868, 135);

  // KPI Strip
  const kpis = [
    { label: 'STREAK', value: `${summary.currentStreak}d` },
    { label: 'BEST', value: `${summary.bestStreak}d` },
    { label: 'OVERALL %', value: `${summary.overallCompletionPct}%` },
    { label: 'SWEEPS', value: `${summary.perfectSweeps}` },
  ];
  kpis.forEach((k, idx) => {
    const x = 104 + idx * 224;
    const y = 202;
    ctx.fillStyle = '#1a2232';
    roundRect(ctx, x, y, 206, 104, 18);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText(k.label, x + 22, y + 32);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 34px Inter, system-ui, sans-serif';
    ctx.fillText(k.value, x + 22, y + 72);
  });

  // 5 Game Rows
  summary.games.forEach((g, idx) => {
    const y = 340 + idx * 124;
    ctx.fillStyle = g.solvedToday ? 'rgba(16, 185, 129, 0.08)' : '#1a2232';
    roundRect(ctx, 104, y, 872, 104, 20);
    ctx.fill();
    ctx.strokeStyle = g.solvedToday ? 'rgba(16, 185, 129, 0.35)' : 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = g.solvedToday ? '#34d399' : '#64748b';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText(`0${idx + 1}`, 132, y + 52);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 28px Inter, system-ui, sans-serif';
    ctx.fillText(g.name, 182, y + 40);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px Inter, system-ui, sans-serif';
    ctx.fillText(`${g.completionPct}% Solved · ${g.avgLabel}`, 182, y + 72);

    ctx.textAlign = 'right';
    ctx.fillStyle = g.solvedToday ? '#34d399' : '#94a3b8';
    ctx.font = '700 24px Inter, system-ui, sans-serif';
    ctx.fillText(g.solvedToday ? g.todaySummary || 'Solved' : 'Unsolved', 948, y + 52);
  });

  // Footer URL
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText('Play today’s puzzles at play.cofr.in', 540, 1024);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `daily-arcade-${summary.dayNumber}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
