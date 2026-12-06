const FLAKES = [
  { left: '4%', size: 5, duration: '11s', delay: '0s' },
  { left: '12%', size: 7, duration: '14s', delay: '2s' },
  { left: '21%', size: 4, duration: '10s', delay: '4s' },
  { left: '30%', size: 6, duration: '13s', delay: '1s' },
  { left: '41%', size: 5, duration: '15s', delay: '3s' },
  { left: '53%', size: 7, duration: '12s', delay: '0.5s' },
  { left: '64%', size: 4, duration: '11s', delay: '2.5s' },
  { left: '74%', size: 6, duration: '16s', delay: '1.5s' },
  { left: '84%', size: 5, duration: '12.5s', delay: '3.5s' },
  { left: '93%', size: 7, duration: '14.5s', delay: '0.8s' },
];

export function SnowOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {FLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
