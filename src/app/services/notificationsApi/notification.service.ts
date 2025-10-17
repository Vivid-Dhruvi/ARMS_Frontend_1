import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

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
export class NotificationService {
  constructor(private http: HttpClient) { }

  getNotifications(params?: filterData): Observable<any> {
    return this.http.get<any>('/notifications/');
  }

  readNotification(id: number): Observable<any> {
    return this.http.post(`/notifications/${id}/mark-read`, {});
  }

}
