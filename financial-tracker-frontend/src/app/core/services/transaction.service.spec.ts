import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  let service: TransactionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TransactionService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(TransactionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll() makes GET request to /api/v1/transactions and returns response', () => {
    service.getAll().subscribe((response) => expect(response.total).toBe(1));

    const req = httpMock.expectOne('http://localhost:8080/api/v1/transactions');
    expect(req.request.method).toBe('GET');
    req.flush({ data: [], total: 1, totalIncome: 0, totalExpense: 0, balance: 0, dailyExpenditure: [] });
  });

  it('getById(id) makes GET request to /api/v1/transactions/:id', () => {
    service.getById('123').subscribe((response) => expect(response.data.id).toBe('123'));

    const req = httpMock.expectOne('http://localhost:8080/api/v1/transactions/123');
    expect(req.request.method).toBe('GET');
    req.flush({ data: { id: '123' } });
  });

  it('create(payload) makes POST request with correct body', () => {
    const payload = { title: 'Lunch', amount: 12.5, type: 'EXPENSE' as const, category: 'Food', date: '2025-04-17', note: null };
    service.create(payload).subscribe();

    const req = httpMock.expectOne('http://localhost:8080/api/v1/transactions');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ data: { id: '1' } });
  });

  it('update(id, payload) makes PUT request with correct body', () => {
    const payload = { title: 'Lunch', amount: 12.5, type: 'EXPENSE' as const, category: 'Food', date: '2025-04-17', note: null };
    service.update('123', payload).subscribe();

    const req = httpMock.expectOne('http://localhost:8080/api/v1/transactions/123');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ data: { id: '123' } });
  });

  it('delete(id) makes DELETE request to correct URL', () => {
    service.delete('123').subscribe();

    const req = httpMock.expectOne('http://localhost:8080/api/v1/transactions/123');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
