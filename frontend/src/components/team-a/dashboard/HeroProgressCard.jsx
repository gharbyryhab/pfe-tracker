import { useEffect, useState } from "react";

const DURATION_MS = 900;

export default function HeroProgressCard({ projectProgress }) {
  const end = Math.min(100, Math.max(0, Number(projectProgress) || 0));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(0);
    const start = performance.now();
    let id;

    function tick(now) {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(end * eased);
      if (t < 1) id = requestAnimationFrame(tick);
      else setDisplay(end);
    }

    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [end]);

  const pctRounded = Math.round(display);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-6 text-white shadow-md">
      <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
        Project Progress
      </p>
      <p className="my-4 text-center text-6xl font-black tabular-nums text-white">
        {pctRounded}%
      </p>
      <div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/30">
          <div
            className="h-full rounded-full bg-white transition-[width] duration-100 ease-linear"
            style={{ width: `${Math.round(display)}%` }}
          />
        </div>
        <p className="mt-2 text-center text-xs text-white/60">
          overall completion
        </p>
      </div>
    </div>
  );
}
