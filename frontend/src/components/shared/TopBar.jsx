import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useSidebarStore } from "../../store/sidebarStore";
import { useNotificationStore } from "../../store/notificationStore";
import { uploadProfilePhotoApi } from "../../api/auth";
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
} from "lucide-react";

export default function TopBar({ title }) {
  const { user, token, logout, updatePhoto } = useAuthStore();
  const { toggle } = useSidebarStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef();
  const notifRef = useRef();
  const inputRef = useRef();

  const userId = user?._id || user?.id;
  const allNotifications = useNotificationStore((state) => state.notifications);
  const notifications = allNotifications.filter((n) => String(n.recipientId) === String(userId));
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

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    try {
      const data = await uploadProfilePhotoApi(token, file);
      updatePhoto(data.profilePhoto);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const photoUrl = user?.profilePhoto ? `${BASE_SERVER_URL}/${user.profilePhoto}` : null;
  const initial = user?.name?.[0]?.toUpperCase() || "?";
  const firstName = user?.name?.split(" ")[0] || "";
  const lastInitial = user?.name?.split(" ")[1]?.[0] || "";
  const displayName = lastInitial ? `${firstName} ${lastInitial}.` : firstName;

  return (
    <header className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">

      {/* Left — hamburger + search */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden md:flex items-center">
          <Search className="h-4 w-4 text-gray-400 absolute left-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, sprints..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-full w-72 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">

        {/* Info */}
        <button className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 transition border border-gray-200">
          <Info className="h-4 w-4" />
        </button>

        {/* Bell */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 transition border border-gray-200"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl py-2 z-50 border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <span className="font-semibold text-gray-800">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={() => markAllAsRead(userId)}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">
                    <Bell className="h-8 w-8 text-gray-200 mx-auto mb-2" />
                    No new notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => {
                        markAsRead(notif.id);
                        setNotifOpen(false);
                        navigate(notif.link);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition border-b border-gray-50 last:border-0 ${!notif.isRead ? 'bg-primary-50/30' : ''}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <p className={`text-sm ${!notif.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {notif.message}
                        </p>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Avatar + dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-50 border border-gray-200 transition"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-primary-600 flex-shrink-0">
              {photoUrl
                ? <img src={photoUrl} alt="avatar" className="w-full h-full object-cover" />
                : <span className="text-white font-bold text-sm">{initial}</span>}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden md:block">{displayName}</span>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl py-2 z-50 border border-gray-100">

              {/* Profile */}
              <button
                onClick={() => { inputRef.current.click(); setDropdownOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition"
              >
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary-600" />
                </div>
                <span className="font-medium">{loading ? "Upload..." : "Profile"}</span>
              </button>

              {/* Settings */}
              <button
                onClick={() => { navigate("/settings"); setDropdownOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <Settings className="h-4 w-4 text-gray-500" />
                </div>
                <span className="font-medium">Settings</span>
              </button>

              <div className="border-t border-gray-100 my-1" />

              {/* Logout */}
              <button
                onClick={() => { logout(); navigate("/login"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <LogOut className="h-4 w-4 text-gray-500" />
                </div>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </header>
  );
}