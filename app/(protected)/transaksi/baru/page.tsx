"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTransactions } from "@/hooks/useTransactions";
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { User } from "@/types";

export default function TransaksiBaruPage() {
    const router = useRouter();
    const { createTransaction, isLoading } = useTransactions();
    const [type, setType] = useState<"PEMASUKAN" | "PENGELUARAN">("PEMASUKAN");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [studentId, setStudentId] = useState("");
    const [students, setStudents] = useState<User[]>([]);
    const [loadingStudents, setLoadingStudents] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await fetch("/api/students");
                const data = await res.json();
                if (data.success) {
                    setStudents(data.data);
                }
            } catch {
                console.error("Failed to fetch students");
            } finally {
                setLoadingStudents(false);
            }
        };
        fetchStudents();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess(false);

        if (!amount || !description) {
            setError("Jumlah dan deskripsi wajib diisi");
            return;
        }

        if (type === "PEMASUKAN" && !studentId) {
            setError("Pilih siswa untuk pemasukan");
            return;
        }

        const result = await createTransaction({
            type,
            amount: parseInt(amount),
            description,
            studentId: type === "PEMASUKAN" ? studentId : undefined,
        });

        if (result.success) {
            setSuccess(true);
            setAmount("");
            setDescription("");
            setStudentId("");
            setTimeout(() => {
                router.push("/transaksi");
            }, 1500);
        } else {
            setError(result.error || "Gagal menyimpan transaksi");
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Input Transaksi Baru ✏️
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Catat pemasukan atau pengeluaran kas kelas
                </p>
            </div>

            {/* Form Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Form Transaksi</CardTitle>
                    <CardDescription className="text-slate-500">
                        Isi data transaksi dengan benar
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Success Message */}
                        {success && (
                            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 text-center">
                                ✅ Transaksi berhasil disimpan! Mengalihkan...
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-500 text-center">
                                {error}
                            </div>
                        )}

                        {/* Transaction Type Toggle */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                                Tipe Transaksi
                            </label>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setType("PEMASUKAN")}
                                    className={`flex-1 py-4 rounded-xl font-medium transition-all duration-200 ${type === "PEMASUKAN"
                                            ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25"
                                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Pemasukan
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setType("PENGELUARAN")}
                                    className={`flex-1 py-4 rounded-xl font-medium transition-all duration-200 ${type === "PENGELUARAN"
                                            ? "bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25"
                                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                        </svg>
                                        Pengeluaran
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Student Select (only for PEMASUKAN) */}
                        {type === "PEMASUKAN" && (
                            <Select
                                label="Pilih Siswa"
                                value={studentId}
                                onChange={(e) => setStudentId(e.target.value)}
                                disabled={loadingStudents}
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {students.map((student) => (
                                    <option key={student.id} value={student.id}>
                                        {student.name}
                                    </option>
                                ))}
                            </Select>
                        )}

                        {/* Amount */}
                        <Input
                            label="Jumlah (Rp)"
                            type="number"
                            placeholder="Contoh: 50000"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            icon={
                                <span className="text-sm font-medium">Rp</span>
                            }
                        />

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Deskripsi / Keterangan
                            </label>
                            <textarea
                                rows={3}
                                placeholder={
                                    type === "PEMASUKAN"
                                        ? "Contoh: Iuran kas mingguan"
                                        : "Contoh: Beli spidol dan penghapus"
                                }
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => router.back()}
                                className="flex-1"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                variant={type === "PEMASUKAN" ? "success" : "danger"}
                                isLoading={isLoading}
                                className="flex-1"
                            >
                                {type === "PEMASUKAN" ? "Simpan Pemasukan" : "Simpan Pengeluaran"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
