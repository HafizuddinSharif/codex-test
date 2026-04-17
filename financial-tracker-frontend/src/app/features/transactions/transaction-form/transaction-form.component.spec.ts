import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { TransactionFormComponent } from './transaction-form.component';
import { TransactionService } from '../../../core/services/transaction.service';
import { provideAnimations } from '@angular/platform-browser/animations';
import { vi } from 'vitest';

describe('TransactionFormComponent', () => {
  let fixture: ComponentFixture<TransactionFormComponent>;
  let component: TransactionFormComponent;
  let transactionService: {
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    getById: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    transactionService = {
      create: vi.fn(),
      update: vi.fn(),
      getById: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [TransactionFormComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map() } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('Form is invalid when required fields are empty', () => {
    component.form.patchValue({ title: '', amount: 0, category: '', date: '' });
    expect(component.form.invalid).toBe(true);
  });

  it('Form is invalid when amount is 0 or negative', () => {
    component.form.patchValue({ title: 'Lunch', amount: 0, category: 'Food', date: '2025-04-17' });
    expect(component.form.invalid).toBe(true);
    component.form.patchValue({ amount: -10 });
    expect(component.form.invalid).toBe(true);
  });

  it('Form is valid with all required fields filled', () => {
    component.form.patchValue({ title: 'Lunch', amount: 12.5, category: 'Food', date: '2025-04-17', type: 'EXPENSE' });
    expect(component.form.valid).toBe(true);
  });

  it('Submitting a valid form calls transactionService.create() (Add mode)', () => {
    transactionService.create.mockReturnValue(of({ data: { id: '1' } } as never));
    component.form.patchValue({ title: 'Lunch', amount: 12.5, category: 'Food', date: '2025-04-17', type: 'EXPENSE' });

    component.submit();

    expect(transactionService.create).toHaveBeenCalled();
  });

  it('Submitting a valid form calls transactionService.update() (Edit mode)', async () => {
    await TestBed.resetTestingModule();
    transactionService = {
      create: vi.fn(),
      update: vi.fn(),
      getById: vi.fn()
    };
    transactionService.getById.mockReturnValue(of({
      data: {
        id: '1', title: 'Lunch', amount: 12.5, type: 'EXPENSE', category: 'Food', date: '2025-04-17',
        note: 'Note', createdAt: '2025-04-17T10:00:00', updatedAt: '2025-04-17T10:00:00'
      }
    }));
    transactionService.update.mockReturnValue(of({ data: { id: '1' } } as never));

    await TestBed.configureTestingModule({
      imports: [TransactionFormComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    component.form.patchValue({ title: 'Updated Lunch' });
    component.submit();

    expect(transactionService.update).toHaveBeenCalled();
  });

  it('Pre-fills form fields when in Edit mode', async () => {
    await TestBed.resetTestingModule();
    transactionService = {
      create: vi.fn(),
      update: vi.fn(),
      getById: vi.fn()
    };
    transactionService.getById.mockReturnValue(of({
      data: {
        id: '1', title: 'Lunch', amount: 12.5, type: 'EXPENSE', category: 'Food', date: '2025-04-17',
        note: 'Note', createdAt: '2025-04-17T10:00:00', updatedAt: '2025-04-17T10:00:00'
      }
    }));

    await TestBed.configureTestingModule({
      imports: [TransactionFormComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: TransactionService, useValue: transactionService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    expect(component.form.getRawValue().title).toBe('Lunch');
    expect(component.form.getRawValue().note).toBe('Note');
  });
});
