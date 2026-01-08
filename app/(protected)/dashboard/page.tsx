"use client";

import { useAuth } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import Card, { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
    const { user } = useAuth();
    const { stats, isLoading, error } = useDashboard();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-500 text-center">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Selamat Datang, {user?.name}! 👋
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Berikut adalah ringkasan kas kelas Anda
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Total Saldo */}
                <Card variant="gradient-green" className="relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                    <CardHeader>
                        <CardDescription className="text-emerald-100">Total Saldo Kas</CardDescription>
                        <CardTitle className="text-3xl font-bold text-white">
                            {formatCurrency(stats?.totalSaldo || 0)}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-emerald-100 text-sm">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Saldo saat ini</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Pengeluaran Bulan Ini */}
                <Card variant="gradient-red" className="relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                    <CardHeader>
                        <CardDescription className="text-rose-100">Pengeluaran Bulan Ini</CardDescription>
                        <CardTitle className="text-3xl font-bold text-white">
                            {formatCurrency(stats?.pengeluaranBulanIni || 0)}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-rose-100 text-sm">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                            </svg>
                            <span>Total pengeluaran</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Pemasukan Bulan Ini / Tabungan Pribadi */}
                {user?.role === "SISWA" ? (
                    <Card variant="gradient-blue" className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                        <CardHeader>
                            <CardDescription className="text-blue-100">Tabungan Saya</CardDescription>
                            <CardTitle className="text-3xl font-bold text-white">
                                {formatCurrency(stats?.tabunganPribadi || 0)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 text-blue-100 text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                </svg>
                                <span>Total tabungan Anda</span>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card variant="gradient-blue" className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                        <CardHeader>
                            <CardDescription className="text-blue-100">Pemasukan Bulan Ini</CardDescription>
                            <CardTitle className="text-3xl font-bold text-white">
                                {formatCurrency(stats?.pemasukanBulanIni || 0)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 text-blue-100 text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                <span>Total pemasukan</span>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Recent Transactions */}
            <Card>
                <CardHeader>
                    <CardTitle>5 Transaksi Terakhir</CardTitle>
                    <CardDescription className="text-slate-500">
                        Aktivitas keuangan terbaru
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Deskripsi</TableHead>
                                    <TableHead>Tipe</TableHead>
                                    <TableHead className="text-right">Jumlah</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stats.recentTransactions.map((transaction) => (
                                    <TableRow key={transaction.id}>
                                        <TableCell className="text-slate-600 dark:text-slate-400">
                                            {formatDateTime(transaction.date)}
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900 dark:text-white">
                                            {transaction.description}
                                            {transaction.student && (
                                                <span className="text-sm text-slate-500 ml-2">
                                                    ({transaction.student.name})
                                                </span>
                                            )}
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
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            <svg className="w-12 h-12 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p>Belum ada transaksi</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
