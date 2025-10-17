import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, throwError } from "rxjs";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private domain = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get headers with token (except for FormData, no Content-Type)
  private getHeaders(forFormData = false): HttpHeaders {
    const token = localStorage.getItem("token")?.trim() || '';
    let headers = new HttpHeaders().append('Authorization', 'Bearer ' + token);

    // Do NOT set Content-Type for FormData
    if (!forFormData) {
      headers = headers.append('Content-Type', 'application/json');
    }

    return headers;
  }

  private handleError(error: any) {
    return throwError(() => error);
  }

  post(type: string, params: any): Observable<any> {
    const httpOptions = { headers: this.getHeaders() };
    return this.http.post(this.domain + type, params, httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  put(type: string, params: any): Observable<any> {
    const httpOptions = { headers: this.getHeaders() };
    return this.http.put(this.domain + type, params, httpOptions).pipe(
      catchError(this.handleError)
    );
  }

  uploadDocument(formData: FormData): Observable<any> {
    // Pass `true` to skip Content-Type
    const httpOptions = { headers: this.getHeaders(true) };

    return this.http.post(`${this.domain}/materials/documents`, formData, httpOptions).pipe(
      catchError(this.handleError)
    );
  }
}
