import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DURATION_MS = 800;

function useCountFromZero(endValue, durationMs = DURATION_MS) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const end = typeof endValue === "number" && !Number.isNaN(endValue) ? endValue : 0;
    const start = performance.now();
    let id;

    function tick(now) {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(end * eased);
      if (t < 1) id = requestAnimationFrame(tick);
      else setDisplay(end);
    }

    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [endValue, durationMs]);

  return display;
}

function formatMainDisplay(display, suffix, isFloatish) {
  if (suffix === "%") {
    const v = isFloatish ? display : Math.round(display);
    const str = isFloatish
      ? (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1))
      : String(v);
    return `${str}${suffix}`;
  }
  return String(Math.round(display));
}

function StatCard({
  label,
  value,
  suffix,
  accent,
  ghostColor,
  icon: Icon,
  iconColor,
}) {
  const endVal =
    typeof value === "number" && !Number.isNaN(value) ? value : 0;
  const isProgress = suffix === "%";
  const hasDecimal = isProgress && endVal % 1 !== 0;

  const animated = useCountFromZero(endVal, DURATION_MS);
  const mainText = formatMainDisplay(animated, suffix, hasDecimal);
  const ghostText = isProgress
    ? String(hasDecimal ? endVal.toFixed(1) : Math.round(endVal))
    : String(Math.round(endVal));

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm",
        accent
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute bottom-2 right-3 select-none text-8xl font-black opacity-[0.04]",
          ghostColor
        )}
        aria-hidden
      >
        {ghostText}
      </span>

      <div className="relative flex flex-row items-center justify-between gap-2">
        <Icon className={cn("h-5 w-5 shrink-0", iconColor)} aria-hidden />
        <span className="text-right text-xs font-medium uppercase tracking-wide text-gray-400">
          {label}
        </span>
      </div>

      <p className="relative mt-4 text-3xl font-bold tabular-nums text-gray-900">
        {mainText}
      </p>
    </div>
  );
}

export default function ProgressCards({ overview }) {
  const totalTasks = overview?.totalTasks ?? 0;
  const doneTasks = overview?.doneTasks ?? 0;
  const standbyCount = overview?.standbyCount ?? 0;
  const projectProgress = overview?.projectProgress ?? 0;

  const cards = [
    {
      label: "Total Tasks",
      value: totalTasks,
      accent: "border-t-4 border-blue-400",
      ghostColor: "text-blue-400",
      icon: ClipboardList,
      iconColor: "text-blue-400",
    },
    {
      label: "Completed",
      value: doneTasks,
      accent: "border-t-4 border-green-400",
      ghostColor: "text-green-400",
      icon: CheckCircle2,
      iconColor: "text-green-400",
    },
    {
      label: "Blocked",
      value: standbyCount,
      accent: "border-t-4 border-amber-400",
      ghostColor: "text-amber-400",
      icon: AlertTriangle,
      iconColor: "text-amber-400",
    },
    {
      label: "Progress",
      value: projectProgress,
      suffix: "%",
      accent: "border-t-4 border-primary-400",
      ghostColor: "text-primary-400",
      icon: TrendingUp,
      iconColor: "text-primary-400",
    },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  );
}
