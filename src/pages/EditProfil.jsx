import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { apiPut } from "../services/api";

import {
  UserCircle,
  User,
  Lock,
  Save,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

function EditProfil() {
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

  const [nama, setNama] = useState(currentUser?.nama || "");

  const [username, setUsername] = useState(currentUser?.username || "");

  const [password, setPassword] = useState("");

  // ========================================
  // SIMPAN PERUBAHAN
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nama.trim() || !username.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "Nama dan username wajib diisi.",

        confirmButtonText: "Mengerti",

        buttonsStyling: false,

        customClass: {
          popup: "rounded-2xl",

          confirmButton:
            "rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white",
        },
      });

      return;
    }

    try {
      const response = await apiPut(`/users/profile/${currentUser.id}`, {
        nama: nama.trim(),

        username: username.trim(),

        password: password.trim() ? password : null,
      });

      if (!response.success) {
        throw new Error(response.message || "Gagal memperbarui profil.");
      }

      // update local storage

      const updatedUser = {
        ...currentUser,

        nama: nama.trim(),

        username: username.trim(),
      };

      localStorage.setItem("currentUser", JSON.stringify(updatedUser));

      await Swal.fire({
        icon: "success",

        title: "Profil Berhasil Diperbarui",

        text: "Data profil berhasil disimpan.",

        timer: 1500,

        showConfirmButton: false,

        timerProgressBar: true,

        customClass: {
          popup: "rounded-2xl",
        },
      });

      navigate("/");
    } catch (error) {
      console.error("Update profile error:", error);

      Swal.fire({
        icon: "error",

        title: "Gagal Menyimpan",

        text: error.message || "Terjadi kesalahan server.",

        confirmButtonText: "OK",

        buttonsStyling: false,

        customClass: {
          popup: "rounded-2xl",

          confirmButton:
            "rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white",
        },
      });
    }
  };

  if (!currentUser) {
    navigate("/login");

    return null;
  }

  return (
    <div className="max-w-3xl">
      {/* HEADER */}

      <div className="mb-6">
        <h1
          className="
        text-2xl font-bold text-slate-800
        "
        >
          Edit Profil
        </h1>

        <p
          className="
        mt-1 text-sm text-slate-500
        "
        >
          Kelola informasi akun dan keamanan profil Anda.
        </p>
      </div>

      {/* CARD */}

      <div
        className="
        rounded-2xl
        border border-slate-200
        bg-white
        p-9
        shadow-sm
        "
      >
        {/* PROFILE HEADER */}

        <div
          className="
          mb-8 flex items-center gap-5
          rounded-2xl
          border border-blue-100
          bg-gradient-to-r
          from-blue-50
          to-white
          p-5
          "
        >
          <div
            className="
            flex h-20 w-20
            items-center justify-center
            rounded-full
            bg-blue-600
            text-white
            shadow-lg
            shadow-blue-200
            "
          >
            <UserCircle size={48} />
          </div>

          <div>
            <h2
              className="
              text-xl font-bold text-slate-800
              "
            >
              {currentUser.nama}
            </h2>

            <div
              className="
            mt-2 flex items-center gap-2
            "
            >
              <span
                className="
                rounded-full
                bg-blue-100
                px-3 py-1
                text-xs
                font-semibold
                text-blue-700
                "
              >
                {currentUser.role === "guru" ? "Guru" : currentUser.role}
              </span>

              <span
                className="
                rounded-full
                bg-emerald-100
                px-3 py-1
                text-xs
                font-semibold
                text-emerald-700
                "
              >
                Aktif
              </span>
            </div>
          </div>
        </div>

        {/* INFO AKUN */}

        <div
          className="
          mb-6
          grid grid-cols-1
          gap-4
          md:grid-cols-2
          "
        >
          <div
            className="
            rounded-xl
            border border-slate-100
            bg-slate-50
            p-4
            "
          >
            <p
              className="
            text-xs text-slate-400
            "
            >
              Username Saat Ini
            </p>

            <p
              className="
            mt-1
            text-sm
            font-semibold
            text-slate-700
            "
            >
              {currentUser.username}
            </p>
          </div>

          <div
            className="
            rounded-xl
            border border-slate-100
            bg-slate-50
            p-4
            "
          >
            <p
              className="
            text-xs text-slate-400
            "
            >
              Hak Akses
            </p>

            <p
              className="
            mt-1
            flex items-center gap-2
            text-sm
            font-semibold
            text-slate-700
            "
            >
              <ShieldCheck size={16} className="text-blue-600" />

              {currentUser.role}
            </p>
          </div>
        </div>

        {/* FORM */}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* NAMA */}

          <div>
            <label
              className="
              mb-2 block
              text-sm font-medium
              text-slate-700
              "
            >
              Nama Lengkap
            </label>

            <div className="relative">
              <User
                size={19}
                className="
                absolute
                left-3 top-1/2
                -translate-y-1/2
                text-slate-400
                "
              />

              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="
                w-full
                rounded-xl
                border border-slate-200
                bg-white
                py-3 pl-10 pr-4
                text-sm
                shadow-sm
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
                "
              />
            </div>
          </div>

          {/* USERNAME */}

          <div>
            <label
              className="
              mb-2 block
              text-sm font-medium
              text-slate-700
              "
            >
              Username
            </label>

            <div className="relative">
              <User
                size={19}
                className="
                absolute
                left-3 top-1/2
                -translate-y-1/2
                text-slate-400
                "
              />

              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="
                w-full
                rounded-xl
                border border-slate-200
                bg-white
                py-3 pl-10 pr-4
                text-sm
                shadow-sm
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
                "
              />
            </div>
          </div>

          {/* PASSWORD */}

          <div>
            <label
              className="
              mb-2 block
              text-sm font-medium
              text-slate-700
              "
            >
              Password Baru
            </label>

            <div className="relative">
              <Lock
                size={19}
                className="
                absolute
                left-3 top-1/2
                -translate-y-1/2
                text-slate-400
                "
              />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="
                Kosongkan jika tidak ingin
                mengubah password
                "
                className="
                w-full
                rounded-xl
                border border-slate-200
                bg-white
                py-3 pl-10 pr-4
                text-sm
                shadow-sm
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
                "
              />
            </div>
          </div>

          {/* BUTTON */}

          <div
            className="
            flex justify-end
            border-t border-slate-100
            pt-6
            "
          >
            <button
              type="submit"
              className="
              flex items-center gap-2
              rounded-xl
              bg-gradient-to-r
              from-blue-600
              to-blue-700
              px-6 py-3
              text-sm
              font-semibold
              text-white
              shadow-lg
              shadow-blue-200
              transition
              hover:scale-[1.02]
              "
            >
              <Save size={18} />
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfil;
