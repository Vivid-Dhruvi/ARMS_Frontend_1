import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PackageApiService {
  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders();
  }

  getPackages(params?: any): Observable<any> {
    return this.http.get('/packages', { params });
  }

  getPackage(id: number): Observable<any> {
    return this.http.get(`/packages/${id}`);
  }

  createPackage(data: any): Observable<any> {
    const formData = new FormData();
    formData.append('client_id', data.client_id);
    formData.append('total_amount', data.total_amount || '0');
    formData.append('remark', data.remark || '');

    if (data.document) {
      formData.append('document', data.document);
    }

    return this.http.post('/packages', formData, {
      headers: this.getAuthHeaders()
    });
  }

  deletePackage(id: number): Observable<any> {
    return this.http.delete(`/packages/${id}`);
  }

  approvePackage(id: number): Observable<any> {
    return this.http.post(`/packages/${id}/approve`, {});
  }

  rejectPackage(id: number, remark: string): Observable<any> {
    return this.http.post(`/packages/${id}/reject`, { remark });
  }

  clientApprovePackage(id: number): Observable<any> {
    return this.http.post(`/client/packages/${id}/approve`, {});
  }

  clientRejectPackage(id: number, remark?: string): Observable<any> {
    return this.http.post(`/client/packages/${id}/reject`, { remark });
  }

  getMediaTypes(): Observable<any> {
    return this.http.get('/media-types');
  }

  searchClients(query: string): Observable<any> {
    return this.http.get('/users', {
      params: { search: query, type: 'client' }
    });
  }

  getClient(id: string): Observable<any> {
    return this.http.get<any>(`/client/${id}`);
  }

  getClientClassification(id: string): Observable<any> {
    return this.http.get<any>(`/client/${id}/classification`);
  }

  getApprovedMaterials(): Observable<any> {
    return this.http.get<any>('/materials/ready-to-broadcast');
  }

  getPackageData(id: number): Observable<any> {
    return this.http.get<any>(`/packages/${id}`);
  }

  updatePackage(id: number, data: any): Observable<any> {
    return this.http.put(`/packages/${id}`, data);
  }

}