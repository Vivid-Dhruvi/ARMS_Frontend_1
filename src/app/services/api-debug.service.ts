import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiDebugService {

  constructor(private http: HttpClient) { }

  // Test API connectivity
  testApiConnection() {
    console.log('🔍 API Debug Information:');
    console.log('Environment:', environment);
    console.log('API URL:', environment.apiUrl);
    console.log('Domain:', environment.domain);
    
    const token = localStorage.getItem('token');
    console.log('Auth Token:', token ? 'EXISTS' : 'NOT FOUND');
    
    if (token) {
      console.log('Token Preview:', token.substring(0, 20) + '...');
    }
    
    // Test basic connectivity
    return this.http.get(`${environment.apiUrl}/health`, {
      withCredentials: true
    });
  }

  // Test proforma invoice endpoints
  testProformaEndpoints() {
    console.log('🧪 Testing Proforma Invoice Endpoints:');
    
    const endpoints = [
      '/proforma-invoices',
      '/proforma-invoice-contracts'
    ];
    
    endpoints.forEach(endpoint => {
      const url = `${environment.apiUrl}${endpoint}`;
      console.log(`Testing: ${url}`);
      
      this.http.get(url, { withCredentials: true }).subscribe({
        next: (response) => {
          console.log(`✅ ${endpoint} - Success:`, response);
        },
        error: (error) => {
          console.log(`❌ ${endpoint} - Error:`, {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            url: error.url
          });
        }
      });
    });
  }
}