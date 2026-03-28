import {
  GitCommitHorizontal,
  Users,
  BadgeCheck,
  FileText,
} from "lucide-react";

const ALL_TYPES = ["status_change", "meeting", "validation", "report"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEARS = [2024, 2025, 2026, 2027];

const TYPE_ROWS = [
  {
    type: "status_change",
    label: "Status Changes",
    Icon: GitCommitHorizontal,
    active:
      "border-blue-500 bg-blue-500 text-white [&_svg]:text-white",
    inactive: "border-gray-200 bg-gray-100 text-gray-400 [&_svg]:text-blue-500",
  },
  {
    type: "meeting",
    label: "Meetings",
    Icon: Users,
    active:
      "border-violet-500 bg-violet-500 text-white [&_svg]:text-white",
    inactive: "border-gray-200 bg-gray-100 text-gray-400 [&_svg]:text-violet-500",
  },
  {
    type: "validation",
    label: "Validations",
    Icon: BadgeCheck,
    active:
      "border-green-500 bg-green-500 text-white [&_svg]:text-white",
    inactive: "border-gray-200 bg-gray-100 text-gray-400 [&_svg]:text-green-500",
  },
  {
    type: "report",
    label: "Reports",
    Icon: FileText,
    active:
      "border-amber-500 bg-amber-500 text-white [&_svg]:text-white",
    inactive: "border-gray-200 bg-gray-100 text-gray-400 [&_svg]:text-amber-500",
  },
];

export default function TimelineFilters({
  filters,
  onFilterChange,
  month,
  year,
  onPeriodChange,
  excludeTypes = [],
}) {
  const allowedTypes = ALL_TYPES.filter((t) => !excludeTypes.includes(t));
  const typeRows = TYPE_ROWS.filter((row) => !excludeTypes.includes(row.type));
  const activeSet = new Set(Array.isArray(filters) ? filters : []);

  function toggleType(t) {
    if (excludeTypes.includes(t)) return;
    const next = new Set(activeSet);
    if (next.has(t)) next.delete(t);
    else next.add(t);
    let arr = [...next];
    if (arr.length === 0) {
      arr = [...allowedTypes];
    }
    onFilterChange?.(arr);
  }

  const monthValue = month == null || month === "" ? "" : String(month);
  const yearValue = year == null || year === "" ? "" : String(year);

  return (
    <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {typeRows.map(({ type, label, Icon, active, inactive }) => {
            const isOn = activeSet.has(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                  isOn ? active : inactive
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            value={monthValue}
            onChange={(e) => {
              const v = e.target.value;
              const m = v === "" ? null : Number(v);
              const y =
                year == null || year === "" ? null : Number(year);
              onPeriodChange?.(m, y);
            }}
            aria-label="Month"
          >
            <option value="">All months</option>
            {MONTH_NAMES.map((name, i) => (
              <option key={name} value={String(i + 1)}>
                {name}
              </option>
            ))}
          </select>
          <select
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            value={yearValue}
            onChange={(e) => {
              const v = e.target.value;
              const y = v === "" ? null : Number(v);
              const m =
                month == null || month === "" ? null : Number(month);
              onPeriodChange?.(m, y);
            }}
            aria-label="Year"
          >
            <option value="">All years</option>
            {YEARS.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
