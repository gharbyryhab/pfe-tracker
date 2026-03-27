import { useEffect } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`fixed top-6 right-6 z-[100] flex items-start gap-3 px-4 py-3
      rounded-xl shadow-xl border max-w-sm w-full
      ${type === "success"
        ? "bg-green-50 border-green-200 text-green-800"
        : "bg-red-50 border-red-200 text-red-700"}`}
    >
      {type === "success"
        ? <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
        : <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
      }
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}