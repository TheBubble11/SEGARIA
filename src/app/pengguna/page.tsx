"use client";

import React, { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { EyeIcon, EyeOffIcon, PlusIcon } from "@/components/ui/icons";
import {
  Button,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
} from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import type { StaffUser, UserRole, UserStatus } from "@/types";

const PAGE_SIZE = 5;

export default function PenggunaPage() {
  const { users, addUser, updateUser, deleteUser, globalSearch } = useStore();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"Semua role" | UserRole>(
    "Semua role"
  );
  const [page, setPage] = useState(1);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [role, setRole] = useState<UserRole>("Kasir");
  const [status, setStatus] = useState<UserStatus>("Aktif");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Delete confirmation
  const [deletingUser, setDeletingUser] = useState<StaffUser | null>(null);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        !effectiveSearch ||
        u.name.toLowerCase().includes(effectiveSearch) ||
        u.username.toLowerCase().includes(effectiveSearch);
      const matchRole = roleFilter === "Semua role" || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, effectiveSearch, roleFilter]);

  const activeCount = users.filter((u) => u.status === "Aktif").length;
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingUser(null);
    setName("");
    setUsername("");
    setPassword("");
    setShowPass(false);
    setRole("Kasir");
    setStatus("Aktif");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEditModal = (user: StaffUser) => {
    setEditingUser(user);
    setName(user.name);
    setUsername(user.username);
    setPassword("");
    setShowPass(false);
    setRole(user.role);
    setStatus(user.status);
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanName || !cleanUsername) {
      setErrorMsg("Nama lengkap dan username wajib diisi.");
      return;
    }

    if (/\s/.test(cleanUsername)) {
      setErrorMsg("Username tidak boleh mengandung spasi.");
      return;
    }

    if (!editingUser && password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    setIsSaving(true);
    try {
      const ok = editingUser
        ? await updateUser(editingUser.id, {
            name: cleanName,
            username: cleanUsername,
            role,
            status,
          })
        : await addUser({
            name: cleanName,
            username: cleanUsername,
            password,
            role,
            status,
          });

      if (ok) {
        setModalOpen(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell title="Pengguna">
      <div className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-7">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Cari nama atau username..."
            className="flex-1"
          />

          <div className="flex items-center gap-2.5">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as "Semua role" | UserRole);
                setPage(1);
              }}
              className="h-10 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm font-medium text-[#1D2D24] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 cursor-pointer"
            >
              <option value="Semua role">Semua role</option>
              <option value="Admin">Admin</option>
              <option value="Kasir">Kasir</option>
            </select>

            <Button onClick={openAddModal}>
              <PlusIcon size={16} />
              <span>Tambah Pengguna</span>
            </Button>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <h2 className="text-sm font-bold text-[#14221A]">Tim Toko</h2>
          <span className="text-xs text-[#6E7E75]">
            {users.length} pengguna • {activeCount} aktif
          </span>
        </div>

        {/* Users Table (tetap menampilkan struktur kolom meskipun kosong) */}
        <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                <tr>
                  <th className="px-5 py-3.5">Nama</th>
                  <th className="px-5 py-3.5">Username</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Login</th>
                  <th className="px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-[#14221A]">
                        {users.length === 0
                          ? "Belum ada pengguna terdaftar"
                          : "Pengguna tidak ditemukan"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7C72]">
                        {users.length === 0
                          ? "Tambahkan akun Admin atau Kasir untuk mulai mengelola tim toko."
                          : "Coba ubah kata kunci pencarian atau filter role."}
                      </p>
                      <div className="mt-4 flex justify-center">
                        {users.length === 0 ? (
                          <Button size="sm" onClick={openAddModal}>
                            <PlusIcon size={14} />
                            <span>Tambah Pengguna</span>
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSearch("");
                              setRoleFilter("Semua role");
                              setPage(1);
                            }}
                          >
                            Reset Filter
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-[#FAFDFB]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F5EE] text-xs font-bold text-[#14613B]">
                            {user.initials}
                          </div>
                          <span className="font-semibold text-[#14221A]">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#5A6B61]">
                        {user.username}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-[#233329]">
                        {user.role}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge label={user.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#6E7E75] tabular-nums">
                        {user.lastLogin}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="text-[#14613B] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingUser(user)}
                            className="text-[#6B7C72] hover:text-[#DC2626] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>

        {/* Info Banner (Prototype Page 13) */}
        <div className="rounded-xl border border-[#DCE8E0] bg-[#EEF5F0] px-4 py-3 text-xs text-[#3C5847]">
          Kelola akses dengan bijak. Hanya Admin yang dapat menambah dan mengubah
          pengguna.
        </div>
      </div>

      {/* Modal Tambah / Edit Pengguna (Prototype Pages 14, 16, 28) */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? "Edit Pengguna" : "Tambah Pengguna"}
        subtitle={
          editingUser
            ? "Perbarui informasi dan akses pengguna."
            : "Buat akun untuk tim toko Anda."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
              Nama lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMsg("");
              }}
              placeholder="Masukkan nama lengkap"
              className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setErrorMsg("");
              }}
              placeholder="Masukkan username"
              className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
              {editingUser ? "Password baru (opsional)" : "Password"}
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 w-full rounded-xl border border-[#DCE4DF] pl-3.5 pr-10 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8B81] hover:text-[#14613B] cursor-pointer"
              >
                {showPass ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3 text-sm focus:border-[#14613B] focus:outline-none"
              >
                <option value="Kasir">Kasir</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as UserStatus)}
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3 text-sm focus:border-[#14613B] focus:outline-none"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          {errorMsg && <p className="text-xs text-[#DC2626]">{errorMsg}</p>}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={isSaving}
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" size="lg" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Spinner size="xs" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                "Simpan"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingUser)}
        onClose={() => {
          if (!isDeleting) setDeletingUser(null);
        }}
        title="Hapus Pengguna?"
        subtitle={`Akun "${deletingUser?.name ?? ""}" (${deletingUser?.username ?? ""}) akan dihapus.`}
        maxWidthClass="max-w-sm"
      >
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button
            variant="secondary"
            disabled={isDeleting}
            onClick={() => setDeletingUser(null)}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            disabled={isDeleting}
            onClick={async () => {
              if (!deletingUser || isDeleting) return;
              setIsDeleting(true);
              try {
                const ok = await deleteUser(deletingUser.id);
                if (ok) setDeletingUser(null);
              } finally {
                setIsDeleting(false);
              }
            }}
          >
            {isDeleting ? (
              <>
                <Spinner size="xs" />
                <span>Menghapus...</span>
              </>
            ) : (
              "Hapus"
            )}
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}
