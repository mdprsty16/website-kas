"use client";

import { useState, useEffect, useCallback } from "react";
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { formatDateTime } from "@/lib/utils";
import type { User, Role, ApiResponse } from "@/types";

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [createModal, setCreateModal] = useState(false);
    const [editModal, setEditModal] = useState<{ open: boolean; user: User | null }>({ open: false, user: null });
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
    const [form, setForm] = useState({ username: "", password: "", name: "", role: "SISWA" as Role });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchUsers = useCallback(async () => {
        try {
            const res = await fetch("/api/users");
            const data: ApiResponse<User[]> = await res.json();
            if (data.success && data.data) {
                setUsers(data.data);
            }
        } catch {
            console.error("Failed to fetch users");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleCreate = async () => {
        setError("");
        setSubmitting(true);

        try {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data: ApiResponse<User> = await res.json();

            if (data.success && data.data) {
                setUsers((prev) => [data.data!, ...prev]);
                setCreateModal(false);
                setForm({ username: "", password: "", name: "", role: "SISWA" });
            } else {
                setError(data.error || "Gagal membuat user");
            }
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = async () => {
        if (!editModal.user) return;
        setError("");
        setSubmitting(true);

        try {
            const updateData: { name?: string; role?: Role; password?: string } = {
                name: form.name,
                role: form.role,
            };
            if (form.password) updateData.password = form.password;

            const res = await fetch(`/api/users/${editModal.user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updateData),
            });
            const data: ApiResponse<User> = await res.json();

            if (data.success && data.data) {
                setUsers((prev) => prev.map((u) => (u.id === editModal.user!.id ? data.data! : u)));
                setEditModal({ open: false, user: null });
                setForm({ username: "", password: "", name: "", role: "SISWA" });
            } else {
                setError(data.error || "Gagal mengupdate user");
            }
        } catch {
            setError("Terjadi kesalahan");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteModal.id) return;
        setSubmitting(true);

        try {
            await fetch(`/api/users/${deleteModal.id}`, { method: "DELETE" });
            setUsers((prev) => prev.filter((u) => u.id !== deleteModal.id));
            setDeleteModal({ open: false, id: null });
        } catch {
            console.error("Failed to delete user");
        } finally {
            setSubmitting(false);
        }
    };

    const openEditModal = (user: User) => {
        setForm({ username: user.username, password: "", name: user.name, role: user.role });
        setEditModal({ open: true, user });
    };

    const roleLabels: Record<Role, string> = {
        SISWA: "Siswa",
        BENDAHARA: "Bendahara",
        WALI_KELAS: "Wali Kelas",
    };

    const roleBadgeStyles: Record<Role, string> = {
        SISWA: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
        BENDAHARA: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
        WALI_KELAS: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        Kelola Pengguna 👥
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                        Tambah, edit, atau hapus akun pengguna
                    </p>
                </div>
                <Button onClick={() => setCreateModal(true)}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Tambah Pengguna
                </Button>
            </div>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Pengguna</CardTitle>
                    <CardDescription className="text-slate-500">
                        Total {users.length} pengguna terdaftar
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <LoadingSpinner size="lg" />
                        </div>
                    ) : users.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Username</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Dibuat</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium text-slate-900 dark:text-white">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-semibold">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                {user.name}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-600 dark:text-slate-400">
                                            {user.username}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleBadgeStyles[user.role]}`}>
                                                {roleLabels[user.role]}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-slate-600 dark:text-slate-400">
                                            {formatDateTime(user.createdAt)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => setDeleteModal({ open: true, id: user.id })}
                                                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            <svg className="w-12 h-12 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            <p>Belum ada pengguna</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Modal */}
            <Modal
                isOpen={createModal}
                onClose={() => setCreateModal(false)}
                title="Tambah Pengguna Baru"
            >
                <div className="space-y-4">
                    {error && (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 text-sm">
                            {error}
                        </div>
                    )}
                    <Input
                        label="Nama Lengkap"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Contoh: Budi Santoso"
                    />
                    <Input
                        label="Username"
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        placeholder="Contoh: budi123"
                    />
                    <Input
                        label="Password"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Minimal 6 karakter"
                    />
                    <Select
                        label="Role"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                    >
                        <option value="SISWA">Siswa</option>
                        <option value="BENDAHARA">Bendahara</option>
                        <option value="WALI_KELAS">Wali Kelas</option>
                    </Select>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="ghost" onClick={() => setCreateModal(false)}>
                            Batal
                        </Button>
                        <Button onClick={handleCreate} isLoading={submitting}>
                            Simpan
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={editModal.open}
                onClose={() => setEditModal({ open: false, user: null })}
                title="Edit Pengguna"
            >
                <div className="space-y-4">
                    {error && (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 text-sm">
                            {error}
                        </div>
                    )}
                    <Input
                        label="Nama Lengkap"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <Input
                        label="Password Baru (kosongkan jika tidak ingin mengubah)"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Opsional"
                    />
                    <Select
                        label="Role"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                    >
                        <option value="SISWA">Siswa</option>
                        <option value="BENDAHARA">Bendahara</option>
                        <option value="WALI_KELAS">Wali Kelas</option>
                    </Select>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="ghost" onClick={() => setEditModal({ open: false, user: null })}>
                            Batal
                        </Button>
                        <Button onClick={handleEdit} isLoading={submitting}>
                            Simpan
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Modal */}
            <Modal
                isOpen={deleteModal.open}
                onClose={() => setDeleteModal({ open: false, id: null })}
                title="Hapus Pengguna"
            >
                <div className="space-y-4">
                    <p className="text-slate-600 dark:text-slate-400">
                        Apakah Anda yakin ingin menghapus pengguna ini? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setDeleteModal({ open: false, id: null })}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete} isLoading={submitting}>
                            Hapus
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
