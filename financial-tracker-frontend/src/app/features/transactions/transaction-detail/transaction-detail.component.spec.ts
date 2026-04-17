import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TransactionDetailComponent } from './transaction-detail.component';
import { TransactionService } from '../../../core/services/transaction.service';
import { provideAnimations } from '@angular/platform-browser/animations';
import { vi } from 'vitest';

describe('TransactionDetailComponent', () => {
  let fixture: ComponentFixture<TransactionDetailComponent>;
  let component: TransactionDetailComponent;
  let transactionService: { getById: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    transactionService = { getById: vi.fn(), delete: vi.fn() };
    transactionService.getById.mockReturnValue(of({
      data: {
        id: '1',
        title: 'Lunch',
        amount: 12.5,
        type: 'EXPENSE',
        category: 'Food',
        date: '2025-04-17',
        note: 'Set lunch',
        createdAt: '2025-04-17T10:00:00',
        updatedAt: '2025-04-17T10:30:00'
      }
    }));

    await TestBed.configureTestingModule({
      imports: [TransactionDetailComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionDetailComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('Displays all transaction fields', () => {
    expect(fixture.nativeElement.textContent).toContain('Lunch');
    expect(fixture.nativeElement.textContent).toContain('Set lunch');
    expect(fixture.nativeElement.textContent).toContain('Food');
  });

  it('Shows 404 error state when transaction not found', async () => {
    await TestBed.resetTestingModule();
    transactionService = { getById: vi.fn(), delete: vi.fn() };
    transactionService.getById.mockReturnValue(throwError(() => new Error('404')));

    await TestBed.configureTestingModule({
      imports: [TransactionDetailComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'missing' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionDetailComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Transaction not found');
  });

  it('Navigates to edit route on Edit button click', () => {
    component.goToEdit();
    expect(router.navigate).toHaveBeenCalledWith(['/transactions', '1', 'edit']);
  });
});
