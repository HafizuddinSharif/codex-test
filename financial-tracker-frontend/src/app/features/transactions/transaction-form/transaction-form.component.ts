import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TransactionPayload } from '../../../core/models/transaction.model';
import { TransactionService } from '../../../core/services/transaction.service';

@Component({
  selector: 'app-transaction-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule
  ],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.css'
})
export class TransactionFormComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly transactionService = inject(TransactionService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = ['Food', 'Transport', 'Shopping', 'Salary', 'Entertainment', 'Health', 'Other'];
  readonly isEditMode = signal(false);
  readonly isLoading = signal(false);
  readonly notFound = signal(false);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly title = computed(() => this.isEditMode() ? 'Edit Transaction' : 'Add Transaction');
  readonly submitLabel = computed(() => this.isEditMode() ? 'Update Transaction' : 'Add Transaction');

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    type: ['EXPENSE' as 'INCOME' | 'EXPENSE', [Validators.required]],
    category: ['Food', [Validators.required]],
    date: [new Date().toISOString().slice(0, 10), [Validators.required]],
    note: ['', [Validators.maxLength(500)]]
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.isLoading.set(true);
      this.transactionService.getById(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            this.form.patchValue({
              title: response.data.title,
              amount: response.data.amount,
              type: response.data.type,
              category: response.data.category,
              date: response.data.date,
              note: response.data.note ?? ''
            });
            this.isLoading.set(false);
          },
          error: () => {
            this.notFound.set(true);
            this.isLoading.set(false);
          }
        });
    }
  }

  submit(): void {
    this.fieldErrors.set({});
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const payload: TransactionPayload = {
      ...this.form.getRawValue(),
      note: this.form.getRawValue().note || null
    };

    const id = this.route.snapshot.paramMap.get('id');
    const request$ = this.isEditMode() && id
      ? this.transactionService.update(id, payload)
      : this.transactionService.create(payload);

    request$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.snackBar.open(
            this.isEditMode() ? 'Transaction updated' : 'Transaction added',
            'Close',
            { duration: 3000 }
          );
          void this.router.navigate(this.isEditMode() ? ['/transactions', response.data.id] : ['/transactions']);
        },
        error: (error: { error?: { details?: Record<string, string> } }) => {
          this.fieldErrors.set(error.error?.details ?? {});
        }
      });
  }

  cancel(): void {
    const id = this.route.snapshot.paramMap.get('id');
    void this.router.navigate(this.isEditMode() && id ? ['/transactions', id] : ['/transactions']);
  }

  fieldError(name: string): string | null {
    const control = this.form.get(name);
    if (!control) {
      return null;
    }

    if (this.fieldErrors()[name]) {
      return this.fieldErrors()[name];
    }
    if (!control.touched && !control.dirty) {
      return null;
    }
    if (control.hasError('required')) {
      return 'This field is required';
    }
    if (control.hasError('maxlength')) {
      return `Maximum ${control.getError('maxlength').requiredLength} characters`;
    }
    if (control.hasError('min')) {
      return 'Amount must be greater than 0';
    }
    return null;
  }
}
