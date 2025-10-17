import { Injectable } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SeniorPenalityService {
  constructor(private http: HttpClient) { }
  private apiUrl = environment.apiUrl;
  createUser(params?: any): Observable<any> {
    return this.http.post<any>('/user', params).pipe(
      tap((response: any) => {
        console.log('User created:', response);
      })
    );
  }
  getlistdata(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/penalties`);
  }
  getApplicantData(id: any) {
    return this.http.get<any>(`${environment.apiUrl}/penalties/${id}`);
  }

  // Get overdue invoices for penalty calculation
  getOverdueInvoices(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/penalties/overdue-invoices`);
  }

  // Calculate automatic penalties
  calculateAutomaticPenalties(): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/calculate-automatic`, {});
  }

  // Calculate penalty for specific invoice
  calculateInvoicePenalty(invoiceId: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/calculate-invoice/${invoiceId}`, {});
  }

  // TEST METHODS for manual date testing
  updateInvoiceDatesForTesting(daysBack: number): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/test/update-dates`, {
      days_back: daysBack
    });
  }

  resetInvoiceDatesForTesting(): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/test/reset-dates`, {});
  }

  // Generate reminder letter
  generateReminderLetter(): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/generate-reminder-letter`, {});
  }

  // Update penalty status
  updatePenaltyStatus(penaltyId: any, statusData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/penalties/${penaltyId}`, statusData);
  }

  // Submit penalty for approval
  submitPenaltyForApproval(penaltyId: any, submittedBy: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/${penaltyId}/submit-approval`, {
      submitted_by: submittedBy
    });
  }

  // Approve penalty
  approvePenalty(penaltyId: any, approvedBy: any, approvalNotes?: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/${penaltyId}/approve`, {
      approved_by: approvedBy,
      approval_notes: approvalNotes
    });
  }

  // Get reminder letter for a penalty
  getReminderLetter(penaltyId: any, reminderNumber: number): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/penalties/${penaltyId}/reminders/${reminderNumber}`);
  }

  // Generate RTM-style reminder letter
  generateRTMReminderLetter(penaltyId: any, reminderNumber: number): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/penalties/${penaltyId}/rtm-reminder/${reminderNumber}`, {
      responseType: 'text' as 'json'
    });
  }

  // Create reminder letter
  createReminderLetter(reminderData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/penalties/reminder-letters`, reminderData);
  }

  // Update penalty
  updatePenalty(penaltyId: any, updateData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/penalties/${penaltyId}`, updateData);
  }


  // getlistdata() {
  //     return {
  //       content: [
  //         {
  //           id: 1,
  //           No: 1,
  //           No_Penaliti: 'PEN-1234',
  //           Tarikh_Penalti: '15 Jul 2025',
  //           No_Invois: 'RD-12345',
  //           Tarikh_Invois: '05 Jul 2025',
  //           Kod_Klien_Agensi: 'A2345',
  //           Nama_Klien_Agensi: 'Media Kreatif Sdn.Bhd',
  //           Jumlah_Penalti: 'RM 15,000',
  //           Jenis_Penalti: 'SP1',
  //           Status: 'Belum Bayar',
  //         },
  //         {
  //           id: 2,
  //           No: 2,
  //           No_Penaliti: 'PEN-1236',
  //           Tarikh_Penalti: '20 Jul 2025',
  //           No_Invois: 'RD-12346',
  //           Tarikh_Invois: '10 Jul 2025',
  //           Kod_Klien_Agensi: 'A2345',
  //           Nama_Klien_Agensi: 'Media Kreatif Sdn.Bhd',
  //           Jumlah_Penalti: 'RM 8,000',
  //           Jenis_Penalti: 'SP2',
  //           Status: 'Belum Bayar',
  //         },
  //         {
  //           id: 3,
  //           No: 3,
  //           No_Penaliti: 'PEN-1237',
  //           Tarikh_Penalti: '25 Jul 2025',
  //           No_Invois: 'RD-12347',
  //           Tarikh_Invois: '11 Jul 2025',
  //           Kod_Klien_Agensi: 'A2345',
  //           Nama_Klien_Agensi: 'Media Kreatif Sdn.Bhd',
  //           Jumlah_Penalti: 'RM 9,000',
  //           Jenis_Penalti: 'SP3',
  //           Status: 'Belum Bayar',
  //         },
  //         {
  //           id: 4,
  //           No: 4,
  //           No_Penaliti: 'PEN-1238',
  //           Tarikh_Penalti: '26 Jul 2025',
  //           No_Invois: 'RD-12348',
  //           Tarikh_Invois: '12 Jul 2025',
  //           Kod_Klien_Agensi: 'A2345',
  //           Nama_Klien_Agensi: 'Media Kreatif Sdn.Bhd',
  //           Jumlah_Penalti: 'RM 7,000',
  //           Jenis_Penalti: 'SP4',
  //           Status: 'Belum Bayar',
  //         },
  //         {
  //           id: 5,
  //           No: 5,
  //           No_Penaliti: 'PEN-1239',
  //           Tarikh_Penalti: '21 Jul 2025',
  //           No_Invois: 'RD-12349',
  //           Tarikh_Invois: '13 Jul 2025',
  //           Kod_Klien_Agensi: 'A2345',
  //           Nama_Klien_Agensi: 'Media Kreatif Sdn.Bhd',
  //           Jumlah_Penalti: 'RM 5,000',
  //           Jenis_Penalti: 'SP5',
  //           Status: 'Selesai',
  //         }
  //       ],
  //       totalRecords: 5,
  //     };
  //   }

  // getChildTableListDummy() {
  //   return [
  //     {
  //       no: 1,
  //       No_Invois: 'RD-1234',
  //       Tarikh_Invois: '08 Mac 2025',
  //       Jumlah_Invois: 'RM 2,000.00',
  //       Jumlah_Dibayar: 'RM 0.00',
  //       Jumlah_Tunggakan: 'RM 2,000.00',
  //       Surat_Peringatan: '',
  //     },
  //     {
  //       no: 2,
  //       No_Invois: 'PEN-2345',
  //       Tarikh_Invois: '07 Jan 2025',
  //       Jumlah_Invois: 'RM 50.00',
  //       Jumlah_Dibayar: 'RM 0.00',
  //       Jumlah_Tunggakan: 'RM 50.00',
  //       Surat_Peringatan: 'SP1',

  //     },
  //     {
  //       no: 3,
  //       No_Invois: 'PEN-2545',
  //       Tarikh_Invois: '14 Jan 2025',
  //       Jumlah_Invois: 'RM 51.00',
  //       Jumlah_Dibayar: 'RM 0.00',
  //       Jumlah_Tunggakan: 'RM 50.00',
  //       Surat_Peringatan: 'SP2',
  //       statusDesc: 'Semak',
  //     },
  //     {
  //       no: 4,
  //       No_Invois: 'PEN-2645',
  //       Tarikh_Invois: '07 Jan 2025',
  //       Jumlah_Invois: 'RM 52.00',
  //       Jumlah_Dibayar: 'RM 0.00',
  //       Jumlah_Tunggakan: 'RM 50.00',
  //       Surat_Peringatan: 'SP3',
  //     },
  //     {
  //       no: 5,
  //       No_Invois: 'PEN-2645',
  //       Tarikh_Invois: '07 Jan 2025',
  //       Jumlah_Invois: 'RM 52.00',
  //       Jumlah_Dibayar: 'RM 0.00',
  //       Jumlah_Tunggakan: 'RM 50.00',
  //       Surat_Peringatan: 'SP3',
  //     },
  //   ];
  // }
}


