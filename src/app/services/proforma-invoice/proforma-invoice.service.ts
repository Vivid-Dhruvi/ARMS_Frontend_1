import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, switchMap, delay, throwError } from 'rxjs';

interface filterData {
  "keywords": string,
  "sortBy": string,
  "sortDir": string,
  "pageSize": number,
  "pageNumber": number,
  "filters": { [key: string]: any }
}
@Injectable({
  providedIn: 'root'
})

export class ProformaInvoiceService {

  private apiUrl = `${environment.apiUrl}`;
  private domain = environment.domain;
  constructor(private http: HttpClient) { }

  // private getCsrfCookie(): Observable<any> {
  //   return this.http.get(`${this.domain}/sanctum/csrf-cookie`, { withCredentials: true });
  // }

  getUsers(params?: filterData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/users`, params, {
      withCredentials: true
    });
  }

  createUser(params?: any): Observable<any> {
    return this.http.post<any>('/user', params, {
    }).pipe(
      tap((response) => {
        console.log('User created:', response);
      })
    );
  }
  getProformaList(): Observable<any> {
    // return this.http.get<any>('/proforma-invoices').pipe(
    console.log('🔍 ProformaInvoiceService.getProformaList called');
    console.log('API URL:', `${environment.apiUrl}/proforma-invoices`);
    console.log('Token:', localStorage.getItem('token'));
    console.log('All localStorage:', localStorage);

    return this.http.get<any>(`${environment.apiUrl}/proforma-invoices`).pipe(
      tap(response => console.log('✅ Proforma list response:', response)),
      catchError(error => {
        console.log('❌ Proforma list error:', error);
        return throwError(error);
      })
    );
  }

  getMyPackages(): Observable<any> {
    return this.http.get<any>('/packages/my-packages').pipe(
      tap(response => console.log('✅ My packages response:', response)),
      catchError(error => {
        console.log('❌ My packages error:', error);
        return throwError(error);
      })
    );
  }

  getMyApprovedPackages(): Observable<any> {
    return this.http.get<any>('/packages/my-approved-packages').pipe(
      tap(response => console.log('✅ My approved packages response:', response)),
      catchError(error => {
        console.log('❌ My approved packages error:', error);
        return throwError(error);
      })
    );
  }

  testMyPackages(): Observable<any> {
    return this.http.get<any>('/packages/test-my-packages').pipe(
      tap(response => console.log('✅ Test packages response:', response)),
      catchError(error => {
        console.log('❌ Test packages error:', error);
        return throwError(error);
      })
    );
  }
  getApplicantData(id: any) {
    const url = `proforma-invoices/${id}`;
    console.log('🔍 getApplicantData called with ID:', id);
    console.log('🔍 API URL:', url);
    console.log('🔍 Token:', localStorage.getItem('token'));

    return this.http.get<any>(url, {
      withCredentials: true
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Applicant Data API Success:', data);
          console.log('✅ Applicant Data:', data.data);
        },
        error: (error) => {
          console.error('❌ Applicant Data API Error:', error);
          console.error('❌ Error Status:', error.status);
          console.error('❌ Error Message:', error.message);
        }
      }),
      catchError((error) => {
        console.error('❌ Applicant Data API failed:', error);
        return throwError(error);
      })
    );
  }


  // API call for booking info (same as proforma list but for booking info page)
  // getBookingInfo(params?: any) {
  //   const url = `${environment.apiUrl}/proforma-invoices`;

  //   return this.http.get<any>(url, {
  //  //   }).pipe(
  //     tap({
  //       next: (data) => console.log('Booking Info API Success:', data),
  //       error: (error) => console.error('Booking Info API Error:', error)
  //     }),
  //     catchError((error) => {
  //       console.error('Booking Info API failed:', error);
  //       throw error;
  //     })
  //   );
  // }

  // API call for contract details
  getContractDetails(id: any) {
    const url = `/proforma-invoices/${id}`;
    console.log('🔍 getContractDetails called with ID:', id);

    return this.http.get<any>(url, {
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Contract Details API Success:', data);
          console.log('✅ Contract Details Data:', data.data);
        },
        error: (error) => {
          console.error('❌ Contract Details API Error:', error);
          console.error('❌ Error Status:', error.status);
          console.error('❌ Error Message:', error.message);
        }
      }),
      catchError((error) => {
        console.error('❌ Contract Details API failed:', error);
        return throwError(error);
      })
    );
  }

  // API call for contract table data
  getContractItems(id: any) {
    const url = `/proforma-invoices/${id}/contracts`;
    console.log('🔍 getContractItems called with ID:', id);

    return this.http.get<any>(url, {
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Contract Items API Success:', data);
          console.log('✅ Contract Items Data:', data.data);
        },
        error: (error) => {
          console.error('❌ Contract Items API Error:', error);
          console.error('❌ Error Status:', error.status);
          console.error('❌ Error Message:', error.message);
        }
      }),
      catchError((error) => {
        console.error('❌ Contract Items API failed:', error);
        return throwError(error);
      })
    );
  }

  // API call for creating proforma request
  createProformaRequest(data: any) {
    const url = '/request-proforma';

    return this.http.post<any>(url, data, {
    }).pipe(
      tap({
        next: (data) => console.log('Create Proforma Request API Success:', data),
        error: (error) => console.error('Create Proforma Request API Error:', error)
      }),
      catchError((error) => {
        console.error('Create Proforma Request API failed:', error);
        throw error;
      })
    );
  }

  // API call for generating proforma invoice
  generateProforma(proformaId: any, calculationData: any): Observable<any> {
    const url = `/proforma-invoices/${proformaId}/generate`;
    console.log('🔍 generateProforma called with ID:', proformaId);
    console.log('🔍 Calculation Data:', calculationData);

    return this.http.post<any>(url, calculationData, {
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Generate Proforma API Success:', data);
        },
        error: (error) => {
          console.error('❌ Generate Proforma API Error:', error);
          console.error('❌ Error Status:', error.status);
          console.error('❌ Error Message:', error.message);
        }
      }),
      catchError((error) => {
        console.error('❌ Generate Proforma API failed:', error);
        return throwError(error);
      })
    );
  }

  // API call for downloading proforma invoice PDF
  downloadProforma(proformaId: any): Observable<Blob> {
    const url = `/proforma-invoices/${proformaId}/download`;
    console.log('🔍 downloadProforma called with ID:', proformaId);

    return this.http.get(url, {
      responseType: 'blob',
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Download Proforma API Success:', data);
        },
        error: (error) => {
          console.error('❌ Download Proforma API Error:', error);
          console.error('❌ Error Status:', error.status);
          console.error('❌ Error Message:', error.message);
        }
      }),
      catchError((error) => {
        console.error('❌ Download Proforma API failed:', error);
        return throwError(error);
      })
    );
  }

  // API call for getting specific package details
  getPackageDetails(packageId: string): Observable<any> {
    const url = `/packages/${packageId}`;
    console.log('🔍 getPackageDetails called with ID:', packageId);

    return this.http.get<any>(url, {
    }).pipe(
      tap({
        next: (data) => {
          console.log('✅ Package Details API Success:', data);
        },
        error: (error) => {
          console.error('❌ Package Details API Error:', error);
        }
      }),
      catchError((error) => {
        console.error('❌ Package Details API failed:', error);
        return throwError(error);
      })
    );
  }

  getproformatabelProperties() {
    return [
      {
        id: 1,
        no: 1,
        ClientName: 'Healthy',
        ContractDate: '2025-01-01',
        ContractPeriod: '12 months',
        ContractAmount: 'RM 120,000',
        LatestBroadcastMonth: 'Jul 2025',
        TotalMonths: 7,
        Action: false,
      },
      {
        id: 2,
        no: 2,
        ClientName: 'Don Media',
        ContractDate: '2024-06-15',
        ContractPeriod: '6 months',
        ContractAmount: 'RM 60,000',
        LatestBroadcastMonth: 'Jun 2025',
        TotalMonths: 12,
        Action: false,
      }
    ];
  }

}
