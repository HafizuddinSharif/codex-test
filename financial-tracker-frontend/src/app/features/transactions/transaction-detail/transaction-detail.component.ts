import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Transaction } from '../../../core/models/transaction.model';
import { TransactionService } from '../../../core/services/transaction.service';
import { CurrencyMyrPipe } from '../../../shared/pipes/currency-myr.pipe';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-transaction-detail',
  imports: [DatePipe, RouterLink, MatButtonModule, CurrencyMyrPipe],
  templateUrl: './transaction-detail.component.html',
  styleUrl: './transaction-detail.component.css'
})
export class TransactionDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly transactionService = inject(TransactionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly transaction = signal<Transaction | null>(null);
  readonly isLoading = signal(true);
  readonly notFound = signal(false);

  constructor() {
    this.loadTransaction();
  }

  private loadTransaction(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notFound.set(true);
      this.isLoading.set(false);
      return;
    }

    this.transactionService.getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.transaction.set(response.data);
          this.isLoading.set(false);
        },
        error: () => {
          this.notFound.set(true);
          this.isLoading.set(false);
        }
      });
  }

  goToEdit(): void {
    const id = this.transaction()?.id;
    if (id) {
      void this.router.navigate(['/transactions', id, 'edit']);
    }
  }

  confirmDelete(): void {
    const transaction = this.transaction();
    if (!transaction) {
      return;
    }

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
              void this.router.navigate(['/transactions']);
            }
          });
      });
  }
}
