import '../../styles/ui.css';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number;
  className?: string;
}

export function Skeleton({ width = '100%', height = 16, radius = 8, className = '' }: SkeletonProps) {
  return (
    <div
      className={`ui-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="ui-skeleton-card" aria-hidden="true">
      <div className="ui-skeleton-row">
        <Skeleton width={40} height={40} radius={20} />
        <div className="ui-skeleton-lines">
          <Skeleton width="50%" height={12} />
          <Skeleton width="30%" height={10} />
        </div>
      </div>
      <Skeleton width="80%" height={16} />
      <Skeleton height={12} />
      <Skeleton width="90%" height={12} />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div role="status">
      <span className="ui-sr-only">Loading...</span>
      <div className="ui-skeleton-grid">
        {Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );
}