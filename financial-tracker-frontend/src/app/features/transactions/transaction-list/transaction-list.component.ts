import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe, NgClass } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TransactionService } from '../../../core/services/transaction.service';
import { DailyExpenditure, Transaction } from '../../../core/models/transaction.model';
import { SummaryCardComponent } from '../../../shared/components/summary-card/summary-card.component';
import { CurrencyMyrPipe } from '../../../shared/pipes/currency-myr.pipe';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ExpenditureChartComponent } from '../expenditure-chart/expenditure-chart.component';

@Component({
  selector: 'app-transaction-list',
  imports: [
    DatePipe,
    NgClass,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    SummaryCardComponent,
    CurrencyMyrPipe,
    ExpenditureChartComponent
  ],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.css'
})
export class TransactionListComponent {
  private readonly transactionService = inject(TransactionService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly transactions = signal<Transaction[]>([]);
  readonly dailyExpenditure = signal<DailyExpenditure[]>([]);
  readonly totalIncome = signal(0);
  readonly totalExpense = signal(0);
  readonly balance = signal(0);
  readonly isLoading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.transactionService.getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.transactions.set(response.data);
          this.dailyExpenditure.set(response.dailyExpenditure);
          this.totalIncome.set(response.totalIncome);
          this.totalExpense.set(response.totalExpense);
          this.balance.set(response.balance);
          this.isLoading.set(false);
        },
        error: () => {
          this.error.set('Unable to load transactions right now.');
          this.isLoading.set(false);
        }
      });
  }

  goToDetail(id: string): void {
    void this.router.navigate(['/transactions', id]);
  }

  goToEdit(event: Event, id: string): void {
    event.stopPropagation();
    void this.router.navigate(['/transactions', id, 'edit']);
  }

  confirmDelete(event: Event, transaction: Transaction): void {
    event.stopPropagation();
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        message: 'Are you sure you want to delete this transaction? This action cannot be undone.'
      }
    }).afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed: boolean | undefined) => {
        if (!confirmed) {
          return;
        }

        this.transactionService.delete(transaction.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.snackBar.open('Transaction deleted', 'Close', { duration: 3000 });
              this.loadTransactions();
            },
            error: () => {
              this.snackBar.open('Failed to delete transaction', 'Close', { duration: 3000 });
            }
          });
      });
  }
}
