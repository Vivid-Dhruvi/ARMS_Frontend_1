import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InvoiceapiService {
  private apiUrl = environment.apiUrl; // e.g. 'https://api.example.com'

  constructor(private http: HttpClient) {}

  // Invoices
  getInvoice(params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices`, {
      params,
      withCredentials: true,
    });
  }

  getInvoiceById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/${id}`, {
      withCredentials: true,
    });
  }

  createInvoice(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/invoices`, data, {
      withCredentials: true,
    });
  }

  updateInvoice(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/invoices/${id}`, data, {
      withCredentials: true,
    });
  }

  deleteInvoice(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/invoices/${id}`, {
      withCredentials: true,
    });
  }

  getApprovedProformas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/approved-proformas`, {
      withCredentials: true,
    });
  }

  createInvoiceFromProforma(proformaId: string, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/invoices/from-proforma/${proformaId}`, data, {
      withCredentials: true,
    });
  }

  getInvoiceStatistics(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/statistics`, {
      withCredentials: true,
    });
  }

  getInvoiceFilterOptions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/filter-options`, {
      withCredentials: true,
    });
  }

  // Proforma
  getProformaList(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/proforma-invoices`, {
      withCredentials: true,
    }).pipe(
      tap(res => console.log('✅ Proforma list:', res)),
      catchError(err => {
        console.error('❌ Proforma list error:', err);
        return throwError(() => err);
      })
    );
  }

  getAllInvoices(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/proforma-invoices/all-invoices`, {
      withCredentials: true,
    }).pipe(
      tap(res => console.log('✅ All invoices:', res)),
      catchError(err => {
        console.error('❌ All invoices error:', err);
        return throwError(() => err);
      })
    );
  }

  // Contracts
  getInvoiceContracts(invoiceId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/${invoiceId}/contracts`, {
      withCredentials: true,
    });
  }

  getProformaInvoiceContracts(params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/proforma-invoice-contracts`, {
      params,
      withCredentials: true,
    });
  }

  getProformaInvoiceContractById(contractId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/proforma-invoice-contracts/${contractId}`, {
      withCredentials: true,
    });
  }

  // Invoice Booking (Admin)
  getInvoiceBooking(params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoice-booking`, {
      params,
      withCredentials: true,
    });
  }

  getInvoiceBookingById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoice-booking/${id}`, {
      withCredentials: true,
    });
  }

  getInvoiceBookingFilterOptions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoice-booking/filter-options`, {
      withCredentials: true,
    });
  }

  updateContractProcessingStatus(contractId: string, processed: boolean): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/invoices/contracts/${contractId}/processing-status`,
      { processed },
      { withCredentials: true }
    );
  }

  generateInvoice(invoiceData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/invoices/generate`, invoiceData, {
      withCredentials: true,
    });
  }

  // (Optional) Provider role
  getInvoicesForAmendment(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/invoices/for-amendment`, {
      withCredentials: true,
    });
  }
}
