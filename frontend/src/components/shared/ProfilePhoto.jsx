import { useRef, useState } from "react";
import { uploadProfilePhotoApi } from "../../api/auth";
import { useAuthStore } from "../../store/authStore";

const BASE_URL = "http://localhost:5000";

export default function ProfilePhoto() {
  const { token, user, updatePhoto } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const data = await uploadProfilePhotoApi(token, file);
      updatePhoto(data.profilePhoto);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const photoUrl = user?.profilePhoto
    ? `${BASE_URL}/${user.profilePhoto}`
    : null;

  const initial = user?.name?.[0]?.toUpperCase() || "?";

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        onClick={() => inputRef.current.click()}
        className="w-12 h-12 rounded-full overflow-hidden cursor-pointer border-2 border-primary-500 hover:opacity-80 transition flex items-center justify-center bg-primary-100"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-primary-600 font-bold text-lg leading-none">
            {initial}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        onClick={() => inputRef.current.click()}
        disabled={loading}
        className="text-xs text-primary-600 hover:underline disabled:opacity-50"
      >
        {loading ? "Upload..." : "Changer la photo"}
      </button>

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}