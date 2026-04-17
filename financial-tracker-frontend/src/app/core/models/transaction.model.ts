export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyExpenditure {
  date: string;
  totalExpense: number;
  totalIncome: number;
}

export interface TransactionListResponse {
  data: Transaction[];
  total: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  dailyExpenditure: DailyExpenditure[];
}

export interface TransactionResponse {
  data: Transaction;
}

export interface TransactionPayload {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  note?: string | null;
}

export interface ApiError {
  error: string;
  details?: Record<string, string>;
  id?: string;
}
