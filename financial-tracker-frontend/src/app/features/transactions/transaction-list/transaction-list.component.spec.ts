import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { TransactionListComponent } from './transaction-list.component';
import { TransactionService } from '../../../core/services/transaction.service';
import { MatDialog } from '@angular/material/dialog';
import { provideAnimations } from '@angular/platform-browser/animations';
import { vi } from 'vitest';

describe('TransactionListComponent', () => {
  let fixture: ComponentFixture<TransactionListComponent>;
  let component: TransactionListComponent;
  let router: Router;
  let transactionService: { getAll: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  let dialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    transactionService = { getAll: vi.fn(), delete: vi.fn() };
    dialog = { open: vi.fn() };

    transactionService.getAll.mockReturnValue(of({
      data: [{
        id: '1',
        title: 'Lunch',
        amount: 12.5,
        type: 'EXPENSE',
        category: 'Food',
        date: '2025-04-17',
        note: '',
        createdAt: '2025-04-17T10:00:00',
        updatedAt: '2025-04-17T10:00:00'
      }],
      total: 1,
      totalIncome: 0,
      totalExpense: 12.5,
      balance: -12.5,
      dailyExpenditure: [{ date: '2025-04-17', totalExpense: 12.5, totalIncome: 0 }]
    }));

    await TestBed.configureTestingModule({
      imports: [TransactionListComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionListComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('Displays list of transactions on load', () => {
    expect(component.transactions().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Lunch');
  });

  it('Shows empty state when transaction list is empty', () => {
    transactionService.getAll.mockReturnValue(of({
      data: [], total: 0, totalIncome: 0, totalExpense: 0, balance: 0, dailyExpenditure: []
    }));
    component.loadTransactions();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No transactions yet');
  });

  it('Navigates to detail view on row click', () => {
    component.goToDetail('1');
    expect(router.navigate).toHaveBeenCalledWith(['/transactions', '1']);
  });

  it('Opens confirmation dialog on delete click', () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(false) } as never);
    component.confirmDelete(new Event('click'), component.transactions()[0]);
    expect(dialog.open).toHaveBeenCalled();
  });

  it('Renders the ExpenditureChartComponent', () => {
    const chart = fixture.nativeElement.querySelector('app-expenditure-chart');
    expect(chart).toBeTruthy();
  });
});
