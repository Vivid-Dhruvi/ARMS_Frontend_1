import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReceiptData {
  receipt_id: number;
  payment_id: number;
  receipt_number: string;
  receipt_date: string;
  client_id: string;
  client_name: string;
  client_code: string;
  reference_number: string;
  payment_type: string;
  receipt_type: string;
  amount: string;
  currency: string;
  notes: string;
  total_paid_amount: string;
  status: string;
  channel: string;
  broadcast_month: string;
  invoice_total: string;
  arrears: string;
  payment: string;
  bank_name: string;
  account_no: string;
  reference_date: string;
  number_of_documents: number;
}

export interface ReceiptResponse {
  status: boolean;
  message: string;
  data: ReceiptData;
}

export interface BankInfo {
  Ptj_group_code: string;
  account_number: string;
  bank_name: string;
  Bank_address: string;
  Bank_Id: string;
}

export interface BankInfoResponse {
  content: BankInfo[];
  totalRecords: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReceiptsApiService {
  // private baseUrl = 'http://localhost:8000/api/receipts';
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getReceipts(page: number = 1, pageSize: number = 10): Observable<any> {
    return this.http.get(`${this.baseUrl}/?page=${page}&per_page=${pageSize}`);
  }

  createReceipt(receiptData: any): Observable<ReceiptResponse> {
    return this.http.post<ReceiptResponse>(`${this.baseUrl}/`, receiptData);
  }

  getReceipt(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  updateReceipt(id: string, receiptData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, receiptData);
  }

  deleteReceipt(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  editReceipt(receiptData: any): Observable<ReceiptResponse> {
    return this.http.post<ReceiptResponse>(`${this.baseUrl}/edit`, receiptData);
  }

  transformReceiptDataForTable(apiData: any): any {
    return {
      No: apiData.receipt_id || apiData.id || 0,
      No_Result: apiData.receipt_number || '-',
      Tarikh_Resit: apiData.receipt_date ? new Date(apiData.receipt_date).toLocaleDateString('ms-MY') : '-',
      KodKlienAgensi: apiData.client_code || apiData.client_id || '-',
      NamaKlienAgensi: apiData.client_name || '-',
      Jumlah_Dokumen: apiData.number_of_documents || 0,
      Jumlah_Bayaran: `${apiData.currency || 'RM'} ${apiData.total_paid_amount || apiData.amount || '0.00'}`,
      No_Rujukan: apiData.reference_number || '-',
      Tarikh_Rujukan: apiData.reference_date ? new Date(apiData.reference_date).toLocaleDateString('ms-MY') : '-',
      Status_Resit: apiData.status || 'pending',
      Bulansiaran: apiData.broadcast_month || '-',
      channel: apiData.channel || '-',
      invoice_total: apiData.invoice_total || '0.00',
      arrears: apiData.arrears || '0.00',
      payment: apiData.payment || '0.00',
      bank_name: apiData.bank_name || '-',
      account_no: apiData.account_no || '-'
    };
  }

  transformForPaymentInfo(apiData: any): any {
    return {
      No: apiData.receipt_id || apiData.id || 0,
      No_Dokumen: apiData.receipt_number || '-',
      Tarikh_cilent: apiData.receipt_date ? new Date(apiData.receipt_date).toLocaleDateString('ms-MY') : '-',
      Bulan_Siaran_client: apiData.broadcast_month || '-',
      Saluran_client: apiData.channel || '-',
      Tunggakan_client: `${apiData.currency || 'RM'} ${apiData.arrears || '0.00'}`
    };
  }

  getBankInformation(): Observable<BankInfoResponse> {
    return this.http.get<BankInfoResponse>(`${this.baseUrl}/bank-info`);
  }
}
