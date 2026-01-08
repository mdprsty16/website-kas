"use client";

import { useEffect, useState } from "react";
import { useTransactions } from "@/hooks/useTransactions";
import { useAuth } from "@/hooks/useAuth";
import Card, { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import Select from "@/components/ui/Select";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { formatCurrency, formatDateTime, getMonthName } from "@/lib/utils";
import type { Transaction } from "@/types";

export default function TransaksiPage() {
    const { user } = useAuth();
    const { transactions, isLoading, fetchTransactions, updateTransaction, deleteTransaction } = useTransactions();
    const [selectedMonth, setSelectedMonth] = useState<string>("");
    const [selectedType, setSelectedType] = useState<string>("");
    const [editModal, setEditModal] = useState<{ open: boolean; transaction: Transaction | null }>({ open: false, transaction: null });
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
    const [editForm, setEditForm] = useState({ amount: "", description: "" });

    useEffect(() => {
        const now = new Date();
        const filter: { month?: number; year?: number; type?: "PEMASUKAN" | "PENGELUARAN" } = {};

        if (selectedMonth) {
            const [year, month] = selectedMonth.split("-").map(Number);
            filter.month = month;
            filter.year = year;
        }

        if (selectedType) {
            filter.type = selectedType as "PEMASUKAN" | "PENGELUARAN";
        }

        fetchTransactions(selectedMonth || selectedType ? filter : undefined);
    }, [selectedMonth, selectedType, fetchTransactions]);

    const handleEdit = (transaction: Transaction) => {
        setEditForm({
            amount: transaction.amount.toString(),
            description: transaction.description,
        });
        setEditModal({ open: true, transaction });
    };

    const handleEditSubmit = async () => {
        if (!editModal.transaction) return;
        await updateTransaction(editModal.transaction.id, {
            amount: parseInt(editForm.amount),
            description: editForm.description,
        });
        setEditModal({ open: false, transaction: null });
    };

    const handleDelete = async () => {
        if (!deleteModal.id) return;
        await deleteTransaction(deleteModal.id);
        setDeleteModal({ open: false, id: null });
    };

    // Generate month options
    const monthOptions = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        monthOptions.push({
            value: `${date.getFullYear()}-${date.getMonth()}`,
            label: `${getMonthName(date.getMonth())} ${date.getFullYear()}`,
        });
    }

    const isBendahara = user?.role === "BENDAHARA";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Riwayat Transaksi 📋
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Lihat seluruh catatan keuangan kas kelas
                </p>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-4">
                        <div className="w-48">
                            <Select
                                label="Bulan"
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                            >
                                <option value="">Semua Bulan</option>
                                {monthOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div className="w-48">
                            <Select
                                label="Tipe"
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                            >
                                <option value="">Semua Tipe</option>
                                <option value="PEMASUKAN">Pemasukan</option>
                                <option value="PENGELUARAN">Pengeluaran</option>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Daftar Transaksi</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <LoadingSpinner size="lg" />
                        </div>
                    ) : transactions.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Deskripsi</TableHead>
                                    <TableHead>Siswa</TableHead>
                                    <TableHead>Tipe</TableHead>
                                    <TableHead className="text-right">Jumlah</TableHead>
                                    {isBendahara && <TableHead className="text-right">Aksi</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transactions.map((transaction) => (
                                    <TableRow key={transaction.id}>
                                        <TableCell className="text-slate-600 dark:text-slate-400">
                                            {formatDateTime(transaction.date)}
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900 dark:text-white">
                                            {transaction.description}
                                        </TableCell>
                                        <TableCell className="text-slate-600 dark:text-slate-400">
                                            {transaction.student?.name || "-"}
                                        </TableCell>
                                        <TableCell>
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${transaction.type === "PEMASUKAN"
                                                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                                                        : "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400"
                                                    }`}
                                            >
                                                {transaction.type === "PEMASUKAN" ? "Masuk" : "Keluar"}
                                            </span>
                                        </TableCell>
                                        <TableCell
                                            className={`text-right font-semibold ${transaction.type === "PEMASUKAN"
                                                    ? "text-emerald-600"
                                                    : "text-rose-600"
                                                }`}
                                        >
                                            {transaction.type === "PEMASUKAN" ? "+" : "-"}
                                            {formatCurrency(transaction.amount)}
                                        </TableCell>
                                        {isBendahara && (
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleEdit(transaction)}
                                                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteModal({ open: true, id: transaction.id })}
                                                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            <svg className="w-12 h-12 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p>Tidak ada transaksi ditemukan</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Edit Modal */}
            <Modal
                isOpen={editModal.open}
                onClose={() => setEditModal({ open: false, transaction: null })}
                title="Edit Transaksi"
            >
                <div className="space-y-4">
                    <Input
                        label="Jumlah"
                        type="number"
                        value={editForm.amount}
                        onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                    />
                    <Input
                        label="Deskripsi"
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    />
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setEditModal({ open: false, transaction: null })}>
                            Batal
                        </Button>
                        <Button onClick={handleEditSubmit}>Simpan</Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Modal */}
            <Modal
                isOpen={deleteModal.open}
                onClose={() => setDeleteModal({ open: false, id: null })}
                title="Hapus Transaksi"
            >
                <div className="space-y-4">
                    <p className="text-slate-600 dark:text-slate-400">
                        Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setDeleteModal({ open: false, id: null })}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Hapus
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
