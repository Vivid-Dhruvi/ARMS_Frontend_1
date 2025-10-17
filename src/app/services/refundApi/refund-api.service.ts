import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
export class RefundApiService {

  constructor(private http: HttpClient) {}

  getRefundList(params?: any): Observable<any> {
    return this.http.get<any>('/ad-package-refund/fetch/refund-package', { params });
  }


submitRefundApprover(payload: any): Observable<any> {
  return this.http.post<any>(
    '/ad-package-refund/request',
    payload
  );
}

providerApproveCancellation(payload: any): Observable<any> {
  return this.http.post<any>(
    '/ad-package-cancellations/preparer-check',
    payload
  );
}

  approveCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-cancellations/approver-check',
      payload
    );
  }

  approveBPPCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-refund/bpp-review',
      payload
    );
  }

  approveApproverRefundAfterBPP(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-refund/approver-refund-ad-package-confirmation',
      payload
    );
  }

  submitAdjustment(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-refund/select-refund',
      payload
    );
  }

  approverCompleteCancellation(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-refund/approver-finalized',
      payload
    );
  }

  provideCreditAdjustment(payload: any): Observable<any> {
    return this.http.post<any>(
      '/ad-package-refund/preparer-check',
      payload
    );
  }

}
