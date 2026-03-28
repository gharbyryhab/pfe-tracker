import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useSidebarStore } from "../../store/sidebarStore";
import { useNotificationStore } from "../../store/notificationStore";
import { BASE_SERVER_URL } from "../../constants";
import {
  Menu,
  Search,
  Info,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";

export default function TopBar({ title }) {
  const { user, logout } = useAuthStore();
  const { toggle } = useSidebarStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const userId = user?._id || user?.id;
  const allNotifications = useNotificationStore((state) => state.notifications);
  const notifications = allNotifications.filter(
    (n) => String(n.recipientId) === String(userId)
  );
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const photoUrl = user?.profilePhoto
    ? `${BASE_SERVER_URL}/${user.profilePhoto}`
    : null;
  const initial = user?.name?.[0]?.toUpperCase() || "?";
  const firstName = user?.name?.split(" ")[0] || "";
  const lastInitial = user?.name?.split(" ")[1]?.[0] || "";
  const displayName = lastInitial ? `${firstName} ${lastInitial}.` : firstName;

  return (
    <header className="sticky top-0 z-[15] border-b border-gray-200/70 bg-white/75 shadow-sm shadow-gray-200/30 backdrop-blur-xl backdrop-saturate-150">
      {/* Soft accent + decorative glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary-400/35 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-32 top-0 h-24 w-24 rounded-full bg-violet-300/15 blur-2xl"
        aria-hidden
      />

      <div className="relative flex h-[4.25rem] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={toggle}
            className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200/90 bg-gradient-to-b from-white to-gray-50/90 text-gray-600 shadow-sm transition hover:border-primary-200 hover:text-primary-700 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-[1.15rem] w-[1.15rem] transition group-hover:scale-105" strokeWidth={2} />
          </button>

          {title ? (
            <div className="hidden min-w-0 sm:block">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary-500/80" aria-hidden />
                <h1 className="truncate text-lg font-semibold tracking-tight text-gray-900">
                  {title}
                </h1>
              </div>
              <p className="mt-0.5 truncate pl-5 text-[11px] font-medium uppercase tracking-[0.18em] text-gray-400">
                PFE Tracker
              </p>
            </div>
          ) : null}

          <div className="relative hidden max-w-md flex-1 md:flex">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <Search className="h-4 w-4 text-gray-400" strokeWidth={2} />
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, sprints…"
              className="w-full rounded-2xl border border-gray-200/90 bg-gray-50/90 py-2.5 pl-10 pr-4 text-sm text-gray-800 shadow-inner shadow-gray-200/20 transition placeholder:text-gray-400 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-gray-200/60 bg-gray-50/60 p-1 shadow-inner shadow-white/50 sm:gap-2">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition hover:bg-white hover:text-primary-600 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 sm:h-10 sm:w-10"
            aria-label="Help"
          >
            <Info className="h-4 w-4" strokeWidth={2} />
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition hover:bg-white hover:text-primary-600 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 sm:h-10 sm:w-10"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-rose-500 to-red-600 px-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,20rem)] overflow-hidden rounded-2xl border border-gray-100/90 bg-white py-1 shadow-2xl shadow-gray-400/25 ring-1 ring-black/[0.04]">
                <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-indigo-50/40 via-white to-violet-50/30 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-800">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllAsRead(userId)}
                      className="text-xs font-semibold text-primary-600 transition hover:text-primary-800"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-gray-500">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
                        <Bell className="h-6 w-6 text-gray-300" />
                      </div>
                      You&apos;re all caught up
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <button
                        type="button"
                        key={notif.id}
                        onClick={() => {
                          markAsRead(notif.id);
                          setNotifOpen(false);
                          navigate(notif.link);
                        }}
                        className={`w-full border-b border-gray-50 px-4 py-3 text-left transition last:border-0 hover:bg-gray-50/90 ${
                          !notif.isRead ? "bg-primary-50/35" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-sm leading-snug ${
                              !notif.isRead
                                ? "font-semibold text-gray-900"
                                : "text-gray-700"
                            }`}
                          >
                            {notif.message}
                          </p>
                          {!notif.isRead && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-500 shadow-[0_0_0_3px_rgba(99,102,241,0.25)]" />
                          )}
                        </div>
                        <p className="mt-1.5 text-xs text-gray-400">
                          {new Date(notif.createdAt).toLocaleDateString()}{" "}
                          {new Date(notif.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div
            className="mx-0.5 hidden h-8 w-px bg-gray-200/90 sm:block"
            aria-hidden
          />

          <div className="relative pl-0.5" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-white hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 sm:rounded-2xl sm:pr-3"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary-500 via-indigo-600 to-indigo-800 shadow-md ring-2 ring-white">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-white">{initial}</span>
                )}
              </div>
              <span className="hidden max-w-[8rem] truncate text-sm font-semibold text-gray-800 lg:block">
                {displayName}
              </span>
              <ChevronDown
                className={`hidden h-4 w-4 shrink-0 text-gray-400 transition sm:block ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-100/90 bg-white py-2 shadow-2xl shadow-gray-400/20 ring-1 ring-black/[0.04]">
                <button
                  type="button"
                  onClick={() => {
                    navigate("/settings");
                    setDropdownOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-primary-50 hover:text-primary-800"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100">
                    <User className="h-4 w-4 text-primary-600" strokeWidth={2} />
                  </span>
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/settings");
                    setDropdownOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100">
                    <Settings
                      className="h-4 w-4 text-gray-600"
                      strokeWidth={2}
                    />
                  </span>
                  Settings
                </button>
                <div className="my-1 border-t border-gray-100" />
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-red-50 hover:text-red-700"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100">
                    <LogOut className="h-4 w-4 text-gray-600" strokeWidth={2} />
                  </span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
