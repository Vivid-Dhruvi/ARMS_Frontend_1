import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BankguaranteeApiService {

  constructor(private http: HttpClient) {}
    submitBankGauranteeByAgency(payload: any): Observable<any> {
    return this.http.post<any>('/bank-guarantee/store', payload);
  }

  draftBankGauranteeByAgency(payload: any): Observable<any> {
    return this.http.post<any>('/bank-guarantee/update', payload);
  }

  getBankguaranteeById(id: any): Observable<any> {
    return this.http.get<any>(`/bank-guarantee/${id}`);
  }
   updateStatus(formData: any): Observable<any> {
    return this.http.post<any>('/bank-guarantee/update-status', formData);
  }
  downloadPdfs(formData: any): Observable<any>{
    return this.http.post('/bank-guarantee/download', formData, { responseType: 'blob' });
  }
  getUserById(userId: number): Observable<any> {
    return this.http.get<any>(`/users/${userId}`);
  }
}
