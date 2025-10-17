import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

interface filterData {
  keywords: string;
  sortBy: string;
  sortDir: string;
  pageSize: number;
  pageNumber: number;
  filters: { [key: string]: any };
}

@Injectable({
  providedIn: 'root'
})
export class CancellationApiService {

  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders();
  }

  constructor(private http: HttpClient) {}


  getPackage(contractNo: string, user_id?: any): Observable<any> {
    let query = `?contract_no=${contractNo}`;
    if(user_id)
      query = `?contract_no=${contractNo}&user_id=${user_id}`; 
    return this.http.get<any>(
      `/creditadjustment/fetch/contract${query}`
    );
  }

  getPackageById(package_id: string): Observable<any> {
    let query = `?package_id=${package_id}`;
    return this.http.get<any>(
      `/creditadjustment/fetch/get-ad-package-by-id${query}`
    );
  }

  getListAdvertisingPackages(params?: any): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach((key) => {
        const value = (params as any)[key];

        if (value !== null && value !== undefined) {
          // handle nested object (filters)
          if (typeof value === 'object' && !Array.isArray(value)) {
            Object.keys(value).forEach((subKey) => {
              httpParams = httpParams.set(`${key}[${subKey}]`, value[subKey]);
            });
          } else {
            httpParams = httpParams.set(key, value);
          }
        }
      });
    }

    return this.http.get<any>(`/ad-package-cancellations/fetch/cancel-package`, { params: httpParams });
  }

  getMediaTypes(): Observable<any> {
    return this.http.get<any>('/creditadjustment/media/fetch');
  }

  getClients(): Observable<any> {
    return this.http.get<any>('/creditadjustment/fetch/agency');
  }

submitCancellation(payload: any): Observable<any> {
  return this.http.post<any>(
    `/ad-package-cancellations/request`,
    payload
  );
}

providerApproveCancellation(payload: any): Observable<any> {
  return this.http.post<any>(
    `/ad-package-cancellations/preparer-check`,
    payload
  );
}

  approveCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      `/ad-package-cancellations/approver-check`,
      payload
    );
  }

  approveBPPCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      `/ad-package-cancellations/bpp-review`,
      payload
    );
  }

  approveApproverCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      `/ad-package-cancellations/approver-cancel-ad-package-confirmation`,
      payload
    );
  }

  submitAdjustment(payload: any): Observable<any> {
    return this.http.post<any>(
      `/ad-package-cancellations/select-refund`,
      payload
    );
  }

  approverCompleteCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      `/ad-package-cancellations/approver-finalized`,
      payload
    );
  }
}
