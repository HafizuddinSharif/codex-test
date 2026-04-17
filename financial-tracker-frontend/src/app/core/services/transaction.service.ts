import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TransactionListResponse, TransactionPayload, TransactionResponse } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/v1/transactions';

  getAll(): Observable<TransactionListResponse> {
    return this.http.get<TransactionListResponse>(this.baseUrl);
  }

  getById(id: string): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: TransactionPayload): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(this.baseUrl, payload);
  }

  update(id: string, payload: TransactionPayload): Observable<TransactionResponse> {
    return this.http.put<TransactionResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
