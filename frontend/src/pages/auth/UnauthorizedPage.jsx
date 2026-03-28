import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { ShieldX } from "lucide-react";
import Button from "../../components/shared/Button";

const ROLE_LABELS = {
  student: "Student",
  academic_supervisor: "Academic Supervisor",
  company_supervisor: "Company Supervisor",
};

const ROLE_PILL_CLASS = {
  student: "bg-primary-100 text-primary-700",
  academic_supervisor: "bg-blue-100 text-blue-700",
  company_supervisor: "bg-amber-100 text-amber-700",
};

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const roleKey = user?.role;
  const roleLabel = ROLE_LABELS[roleKey] || roleKey || "—";
  const rolePillClass =
    ROLE_PILL_CLASS[roleKey] || "bg-gray-100 text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-8 h-8 text-red-400" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Access Denied
        </h1>
        <p className="text-sm text-gray-500 mb-1">
          You don&apos;t have permission to view this page.
        </p>

        <p className="text-sm text-gray-400 mb-8 flex flex-wrap items-center justify-center gap-2">
          <span>Your current role is:</span>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${rolePillClass}`}
          >
            {roleLabel}
          </span>
        </p>

        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            fullWidth
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
