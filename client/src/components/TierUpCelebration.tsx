import '../styles/celebration.css';

const COLORS = ['#5B5FFF', '#F59E0B', '#22C55E', '#EC4899', '#0EA5E9', '#7C3AED'];

interface Props {
  tier: number;
  onClose: () => void;
}

export default function TierUpCelebration({ tier, onClose }: Props) {
  const pieces = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 100) / 36 + (i % 3) * 1.5,
    delay: (i % 12) * 0.12,
    duration: 2.6 + (i % 5) * 0.4,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="tierup-overlay" onClick={onClose}>
      <div className="tierup-confetti" aria-hidden="true">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="tierup-piece"
            style={{
              left: `${p.left}%`,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>
      <div className="tierup-card" onClick={e => e.stopPropagation()}>
        <div className="tierup-icon">🏅</div>
        <div className="tierup-title">You reached Tier {tier}!</div>
        <div className="tierup-sub">
          Your completed jobs and mentor reviews unlocked a new level.
          More jobs are now open to you.
        </div>
        <button className="tierup-btn" onClick={onClose}>Keep going →</button>
      </div>
    </div>
  );
}