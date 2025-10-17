import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

interface filterData {
  keywords: string;
  sortBy: string;
  sortDir: string;
  pageSize: number;
  pageNumber: number;
  filters: { [key: string]: any };
}

@Injectable({
  providedIn: 'root',
})
export class CommissioningApiService {
  constructor(private http: HttpClient) {
  }

  getCommissionings(params?: any): Observable<any> {
    return this.http.get<any>('/commision', {params});
  }

  getUserById(userId: number): Observable<any> {
    return this.http.get<any>(`/users/${userId}`);
  }

  getCommissioningDummy() {
    return {
      companyProfile: {
        establishmentDate: '2001-05-15',
        authorizedCapital: 5000000,
        issuedCapital: 3000000,
        latestAddress: '123 Business Park, Jalan Damansara, 50490 Kuala Lumpur',
      },
      director: [
        {
          name: 'Tan Sri Ahmad Bin Ali',
          position: 'Chief Executive Officer',
          address: '45 Jalan Tun Razak, 50400 Kuala Lumpur',
          nationality: 'Malaysian',
          icNo: '800101-14-5678',
        },
      ],
      shareholder: [
        {
          name: 'Dato’ Lim Siew Ling',
          nationality: 'Malaysian',
          totalShare: 250000,
        },
      ],
      clientBudget: [
        {
          name: 'Kementerian Pembangunan Usahawan',
          annualBudget: 1200000,
          spentBudget: 800000,
        },
      ],
      personnel: {
        management: {
          citizen: 5,
          foreigner: 0,
          bumiputera: 2,
          nonBumiputera: 3,
        },
        executive: {
          citizen: 12,
          foreigner: 1,
          bumiputera: 7,
          nonBumiputera: 6,
        },
        jrExecutive: {
          citizen: 20,
          foreigner: 2,
          bumiputera: 10,
          nonBumiputera: 12,
        },
        clerical: {
          citizen: 8,
          foreigner: 0,
          bumiputera: 5,
          nonBumiputera: 3,
        },
        lowStaff: {
          citizen: 15,
          foreigner: 3,
          bumiputera: 9,
          nonBumiputera: 9,
        },
      },
      bankGuarantee: {
        companyName: 'Maybank Berhad',
        registrationNo: '123456-V',
        appointmentLetter: new File(['Dummy content for appointmentLetter'], 'appointmentLetter.pdf', {
          type: 'application/pdf',
        }),
      },

      documents: {
        form1: new File(['Dummy content for Form 1'], 'form1.pdf', {
          type: 'application/pdf',
        }),
        form2: new File(['Dummy content for Form 2'], 'form2.pdf', {
          type: 'application/pdf',
        }),
        form3: new File(['Dummy content for Form 3'], 'form3.pdf', {
          type: 'application/pdf',
        }),
        form4: new File(['Dummy content for Form 4'], 'form4.pdf', {
          type: 'application/pdf',
        }),
        form5: new File(['Dummy content for Form 5'], 'form5.pdf', {
          type: 'application/pdf',
        }),
        form6: new File(['Dummy content for Form 6'], 'form6.pdf', {
          type: 'application/pdf',
        }),
        form7: new File(['Dummy content for Form 7'], 'form7.pdf', {
          type: 'application/pdf',
        }),
      },
      acknowledgement: true,
    };
  }

  getCommissioningStatusDummy(): Observable<any> {
    return new Observable((observer) => {
      observer.next({
        id: 1,
        status: 1, // 1 = draft, 2 = under review, 3 = updating, 4 = passed, 5 = submitted, 6 = query
        process: 1, // 1 = commissioning form, 2 = bank guarantee
        commissioningType: 1, // 1 = new, 2 = renewal
      });
      observer.complete();
    });
  }

  // store commisionings
  storeCommission(formData: any) {
    return this.http.post<any>('/commision/store', formData);
  }

  getCommissioningById(id: string): Observable<any> {
    return this.http.get<any>(`commision/${id}`);
  }

  updateCommission(formData: any): Observable<any> {
    return this.http.post<any>('/commision/update', formData);
  }

  updateCommissionStatus(formData: any): Observable<any> {
    return this.http.post<any>('/commision/update-status', formData);
  }
}
