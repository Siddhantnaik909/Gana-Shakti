type StarsProps = {
  rating: number;
  size?: number;
  className?: string;
};

const STAR_PATH =
  "M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.31l-5.8 3.05 1.1-6.46-4.69-4.58 6.49-.94L12 2.5z";

export function Stars({ rating, size = 14, className = "" }: StarsProps) {
  const clamped = Math.max(0, Math.min(5, rating));
  const percent = (clamped / 5) * 100;
  return (
    <span
      className={`relative inline-flex align-middle ${className}`}
      aria-label={`${clamped.toFixed(1)} out of 5 stars`}
      role="img"
    >
      <span className="flex gap-0.5 text-[#cfc8b8]">
        {[0, 1, 2, 3, 4].map((index) => (
          <svg key={index} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d={STAR_PATH} />
          </svg>
        ))}
      </span>
      <span
        className="absolute inset-0 flex gap-0.5 overflow-hidden text-ember"
        style={{ width: `${percent}%` }}
        aria-hidden
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <svg
            key={index}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="shrink-0"
            aria-hidden
          >
            <path d={STAR_PATH} />
          </svg>
        ))}
      </span>
    </span>
  );
}
