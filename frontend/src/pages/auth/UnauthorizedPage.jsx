import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import Button from "../../components/shared/Button";
import "./UnauthorizedPage.css";

const ROLE_LABELS = {
  student: "Student",
  academic_supervisor: "Academic Supervisor",
  company_supervisor: "Company Supervisor",
};

const ROLE_PILL_CLASS = {
  student: "bg-primary-100 text-primary-800",
  academic_supervisor: "bg-indigo-100 text-indigo-800",
  company_supervisor: "bg-amber-100 text-amber-800",
};

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const roleKey = user?.role;
  const roleLabel = ROLE_LABELS[roleKey] || roleKey || "—";
  const rolePillClass =
    ROLE_PILL_CLASS[roleKey] || "bg-gray-100 text-gray-700";

  return (
    <div className="forbidden-page flex flex-col font-sans">
      <div className="gandalf shrink-0" aria-hidden>
        <div className="fireball" />
        <div className="skirt" />
        <div className="sleeves" />
        <div className="shoulders">
          <div className="hand left" />
          <div className="hand right" />
        </div>
        <div className="head">
          <div className="hair" />
          <div className="beard" />
        </div>
      </div>

      <div className="message">
        <h1>403 — This milestone isn&apos;t on your roadmap</h1>
        <p>
          <span className="accent">PFE Tracker</span> won&apos;t open this
          door: your role or project doesn&apos;t match what lives here. Maybe
          the URL picked up a typo, or this feature is reserved for another hat
          (student, academic, or company supervisor). Your dashboard still knows
          the routes you&apos;re cleared for—head there and pick a path that
          belongs to you.
        </p>
      </div>

      <p className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-2 text-sm text-primary-300/90">
        <span>Signed in as</span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${rolePillClass}`}
        >
          {roleLabel}
        </span>
      </p>

      <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-3">
        <Button variant="primary" fullWidth onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </Button>
        <Button
          variant="ghost"
          fullWidth
          className="!text-primary-200 hover:!bg-white/10 hover:!text-white focus:!ring-primary-500/40"
          onClick={() => navigate(-1)}
        >
          Go back
        </Button>
      </div>
    </div>
  );
}
