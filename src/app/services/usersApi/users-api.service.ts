import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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
export class UsersApiService {
  constructor(private http: HttpClient) { }

  getUsers(params?: filterData): Observable<any> {
    return this.http.post<any>('/users', params);
  }

  createUser(params?: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': '' // Empty string to override
    });
    return this.http.post<any>('/register', params,).pipe(
      tap((response) => {
        console.log('User created:', response);
      })
    );
  }
  departmentList():Observable<any>{
    return this.http.get('/departments')
  }

  forgetPassword ( params :any):Observable<any>{
     return this.http.post<any>(`/reset-password?${params}`,{}).pipe(
      tap((response) => {
        console.log('User created:', response);
      })
    );
  }
}
