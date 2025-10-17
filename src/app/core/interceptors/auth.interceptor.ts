import { HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  // Only prepend base URL if the request URL is relative (doesn't start with http:// or https://)
  const url = req.url.startsWith('http://') || req.url.startsWith('https://')
    ? req.url
    : `${environment.apiUrl}${req.url.startsWith('/') ? req.url : '/' + req.url}`;

  // Check if request body is FormData - if so, don't set Content-Type (let browser set it with boundary)
  const isFormData = req.body instanceof FormData;

  // Only set Content-Type if:
  // 1. Request body is NOT FormData, AND
  // 2. Content-Type header is not already set
  const shouldSetContentType = !isFormData && !req.headers.get('Content-Type');

  const authReq = req.clone({
    url,
    withCredentials: true,
    setHeaders: {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...(shouldSetContentType ? { 'Content-Type': 'application/json' } : {})
    }
  });

  return next(authReq);
}













