import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

const variantConfig = {
  error: {
    icon: AlertCircle,
    container: "bg-red-50 border-red-200 text-red-700",
    title: "Error",
  },
  warning: {
    icon: AlertTriangle,
    container: "bg-amber-50 border-amber-200 text-amber-700",
    title: "Warning",
  },
  info: {
    icon: Info,
    container: "bg-blue-50 border-blue-200 text-blue-700",
    title: "Info",
  },
  success: {
    icon: CheckCircle2,
    container: "bg-green-50 border-green-200 text-green-700",
    title: "Success",
  },
};

function getVariantFromErrorMessage(message) {
  if (!message) return "error";
  const m = String(message).toLowerCase();

  if (m.includes("unauthorized") || m.includes("forbidden") || m.includes("401") || m.includes("403")) {
    return "warning";
  }

  if (
    m.includes("conflict") ||
    m.includes("already exists") ||
    m.includes("already") ||
    m.includes("409")
  ) {
    return "warning";
  }

  if (m.includes("not found") || m.includes("404")) {
    return "info";
  }

  if (m.includes("success")) {
    return "success";
  }

  // Default for backend validation / unexpected errors
  return "error";
}

export function Alert({
  message,
  variant,
  title,
  mode = "toast",
  autoHide = true,
  duration = 4500,
  onClose,
  className,
}) {
  const [open, setOpen] = useState(false);

  const resolvedVariant = useMemo(() => {
    if (variant && variant in variantConfig) return variant;
    return getVariantFromErrorMessage(message);
  }, [variant, message]);

  useEffect(() => {
    if (!message) {
      setOpen(false);
      return;
    }

    // For inline mode we keep the alert visible until the caller clears `message`.
    if (mode === "inline") {
      setOpen(true);
      return;
    }

    setOpen(true);

    if (!autoHide) return undefined;

    const t = setTimeout(() => {
      setOpen(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(t);
  }, [message, mode, autoHide, duration, onClose]);

  if (!message) return null;

  const Icon = variantConfig[resolvedVariant]?.icon || AlertCircle;
  const computedTitle = title || variantConfig[resolvedVariant]?.title || "Notice";

  if (mode === "inline") {
    return (
      <div
        className={cn(
          "flex items-start gap-3 rounded-xl border",
          "px-4 py-3 text-sm shadow-sm",
          variantConfig[resolvedVariant]?.container,
          className
        )}
        role="alert"
        aria-live="polite"
      >
        <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{computedTitle}</p>
          <p className="opacity-90 break-words">{message}</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onClose();
            }}
            className="ml-2 w-8 h-8 rounded-xl hover:bg-black/10 transition flex items-center justify-center text-current"
            aria-label="Close alert"
          >
            <span className="text-lg leading-none">×</span>
          </button>
        )}
      </div>
    );
  }

  // Toast mode
  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed z-50 top-4 right-4 md:top-6 md:right-6",
        "w-[92vw] max-w-md",
        "rounded-2xl border shadow-lg",
        "p-3 md:p-4",
        variantConfig[resolvedVariant]?.container,
        "transition-all duration-200",
        open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[-6px]",
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{computedTitle}</p>
          <p className="text-sm opacity-90 break-words">{message}</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onClose();
            }}
            className="ml-2 w-8 h-8 rounded-xl hover:bg-black/10 transition flex items-center justify-center text-current"
            aria-label="Close alert"
          >
            <span className="text-lg leading-none">×</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Alert;

