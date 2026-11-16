
const ACTIVE_SESSION_KEY = "aksara_browser_session_active";
export const LAST_ACTIVITY_KEY = "aksara_last_activity_at";

// Dipanggil setelah login berhasil
export const startBrowserSession = () => {
  sessionStorage.setItem(ACTIVE_SESSION_KEY, "true");

  localStorage.setItem(
    LAST_ACTIVITY_KEY,
    String(Date.now())
  );
};

// Memeriksa apakah tab browser memiliki sesi aktif
export const isBrowserSessionActive = () => {
  return (
    sessionStorage.getItem(ACTIVE_SESSION_KEY) === "true"
  );
};

// Mengambil waktu aktivitas terakhir
export const getLastActivityAt = () => {
  const value = Number(
    localStorage.getItem(LAST_ACTIVITY_KEY)
  );

  return Number.isFinite(value) && value > 0
    ? value
    : null;
};

// Memperbarui aktivitas pengguna
export const recordBrowserActivity = (
  timestamp = Date.now()
) => {
  if (!isBrowserSessionActive()) return;

  localStorage.setItem(
    LAST_ACTIVITY_KEY,
    String(timestamp)
  );
};

// Membersihkan seluruh data sesi
export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("currentUser");
  localStorage.removeItem(LAST_ACTIVITY_KEY);

  sessionStorage.removeItem(ACTIVE_SESSION_KEY);
};
