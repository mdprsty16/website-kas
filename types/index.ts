// User Types
export type Role = "SISWA" | "BENDAHARA" | "WALI_KELAS";

export interface User {
    id: string;
    username: string;
    name: string;
    role: Role;
    createdAt: string;
}

export interface UserWithPassword extends User {
    password: string;
}

// Transaction Types
export type TransactionType = "PEMASUKAN" | "PENGELUARAN";

export interface Transaction {
    id: string;
    amount: number;
    type: TransactionType;
    description: string;
    proofImage: string | null;
    date: string;
    inputById: string;
    studentId: string | null;
    inputBy?: User;
    student?: User | null;
}

// API Response Types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Dashboard Stats Types
export interface DashboardStats {
    totalSaldo: number;
    pengeluaranBulanIni: number;
    pemasukanBulanIni: number;
    tabunganPribadi?: number;
    recentTransactions: Transaction[];
}

// Form Types
export interface LoginForm {
    username: string;
    password: string;
}

export interface CreateUserForm {
    username: string;
    password: string;
    name: string;
    role: Role;
}

export interface CreateTransactionForm {
    type: TransactionType;
    amount: number;
    description: string;
    studentId?: string;
    proofImage?: string;
}

// Filter Types
export interface TransactionFilter {
    month?: number;
    year?: number;
    type?: TransactionType;
    studentId?: string;
}
