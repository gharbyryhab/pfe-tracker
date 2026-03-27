import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BASE_SERVER_URL } from "@/constants";

const R = 54;
const CIRC = 2 * Math.PI * R;

export default function ProjectHeader({ project, projectProgress }) {
  const title = project?.title ?? "—";
  const description = project?.description ?? "";
  const studentName = project?.studentId?.name ?? "";
  const studentEmail = project?.studentId?.email ?? "";
  const studentPhoto = project?.studentId?.profilePhoto;
  const photoUrl = studentPhoto
    ? `${BASE_SERVER_URL}/${String(studentPhoto).replace(/^\/+/, "")}`
    : null;
  const pct = Math.min(100, Math.max(0, Number(projectProgress) || 0));

  const [dashOffset, setDashOffset] = useState(CIRC);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setDashOffset(CIRC);
    const id = setTimeout(() => {
      setDashOffset(CIRC * (1 - pct / 100));
    }, 100);
    return () => clearTimeout(id);
  }, [pct]);

  useEffect(() => {
    setPhotoFailed(false);
  }, [photoUrl]);

  const initial =
    studentName.trim().length > 0
      ? studentName.trim()[0].toUpperCase()
      : "?";

  return (
    <div className="w-full bg-gray-900 px-8 py-10">
      <div className="flex flex-row items-start justify-between gap-8">
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
            PFE Tracker
          </span>
          <div className="mt-2">
            <Link
              to="/timeline"
              className="text-sm font-semibold text-primary-300 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
            >
              View full timeline →
            </Link>
          </div>
          <h1 className="mt-2 text-3xl font-bold text-white">{title}</h1>
          {description ? (
            <p className="mt-1 max-w-lg text-sm text-gray-400">{description}</p>
          ) : null}

          {(studentName || studentEmail) && (
            <div className="mt-4 flex max-w-lg items-center gap-3 rounded-xl bg-white/10 px-4 py-2">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-primary-600 ring-2 ring-white/20">
                {photoUrl && !photoFailed ? (
                  <img
                    src={photoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <span
                    className="flex h-full w-full items-center justify-center text-sm font-bold text-white"
                    aria-hidden
                  >
                    {initial}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                {studentName ? (
                  <p className="truncate text-sm font-semibold text-white">
                    {studentName}
                  </p>
                ) : null}
                {studentEmail ? (
                  <p className="truncate text-xs text-gray-400">{studentEmail}</p>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <div className="relative h-[140px] w-[140px] shrink-0">
          <svg
            width="140"
            height="140"
            viewBox="0 0 140 140"
            className="-rotate-90"
            aria-hidden
          >
            <circle
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke="#374151"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke="#6366F1"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tabular-nums text-white">
              {Math.round(pct)}%
            </span>
            <span className="text-xs text-gray-400">complete</span>
          </div>
        </div>
      </div>
    </div>
  );
}
