import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import {
  clearAuthSession,
  getLastActivityAt,
  isBrowserSessionActive,
  recordBrowserActivity,
  LAST_ACTIVITY_KEY,
} from "../utils/authSession";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "touchstart",
  "wheel",
  "scroll",
  "mousemove",
];

function SessionTimeout({ children }) {
  const navigate = useNavigate();
  const logoutStarted = useRef(false);

  useEffect(() => {
    if (!isBrowserSessionActive()) return undefined;

    let timeoutId = null;
    let lastMouseMoveAt = 0;

    const clearIdleTimer = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    // Logout otomatis
    const logoutForInactivity = async (showMessage = true) => {
      if (logoutStarted.current) return;

      logoutStarted.current = true;

      clearIdleTimer();
      clearAuthSession();

      if (showMessage) {
        await Swal.fire({
          title: "Sesi Berakhir",
          text: "Anda tidak melakukan aktivitas selama 15 menit. Silakan login kembali.",
          icon: "info",
          confirmButtonText: "Login Kembali",
          allowOutsideClick: false,
          allowEscapeKey: false,
          buttonsStyling: false,
          customClass: {
            popup: "rounded-2xl",
            title: "text-xl font-bold text-slate-800",
            htmlContainer: "text-sm text-slate-500",
            confirmButton:
              "rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white",
          },
        });
      }

      navigate("/login", { replace: true });
    };

    // Memeriksa sisa waktu sesi
    const checkIdleTime = () => {
      if (logoutStarted.current) return;

      const lastActivity = getLastActivityAt();

      if (!lastActivity) {
        void logoutForInactivity(false);
        return;
      }

      const elapsed = Date.now() - lastActivity;
      const remaining = IDLE_TIMEOUT_MS - elapsed;

      if (remaining <= 0) {
        void logoutForInactivity(true);
        return;
      }

      clearIdleTimer();

      timeoutId = window.setTimeout(checkIdleTime, remaining);
    };

    // Mencatat aktivitas pengguna
    const markActivity = () => {
      if (logoutStarted.current) return;

      const now = Date.now();
      const lastActivity = getLastActivityAt();

      if (!lastActivity || now - lastActivity >= IDLE_TIMEOUT_MS) {
        void logoutForInactivity(true);
        return;
      }

      recordBrowserActivity(now);

      checkIdleTime();
    };

    const handleActivity = (event) => {
      if (event.type === "mousemove") {
        const now = Date.now();

        // Membatasi pencatatan gerakan mouse
        if (now - lastMouseMoveAt < 1000) return;

        lastMouseMoveAt = now;
      }

      markActivity();
    };

    // Memeriksa sesi ketika pengguna kembali ke tab
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      checkIdleTime();

      if (!logoutStarted.current) {
        markActivity();
      }
    };

    const handleWindowFocus = () => {
      checkIdleTime();

      if (!logoutStarted.current) {
        markActivity();
      }
    };

    // Sinkronisasi aktivitas dan logout antar-tab
    const handleStorageChange = (event) => {
      if (event.key === LAST_ACTIVITY_KEY) {
        if (!event.newValue) {
          void logoutForInactivity(false);
        } else {
          checkIdleTime();
        }

        return;
      }

      if (
        (event.key === "token" || event.key === "currentUser") &&
        event.newValue === null
      ) {
        void logoutForInactivity(false);
      }
    };

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, { passive: true });
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("focus", handleWindowFocus);

    window.addEventListener("storage", handleStorageChange);

    // Memulai pemeriksaan sesi
    checkIdleTime();

    return () => {
      clearIdleTimer();

      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("focus", handleWindowFocus);

      window.removeEventListener("storage", handleStorageChange);
    };
  }, [navigate]);

  return children;
}

export default SessionTimeout;
