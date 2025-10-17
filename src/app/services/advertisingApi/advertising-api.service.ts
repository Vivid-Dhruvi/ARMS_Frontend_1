import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FilterData {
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
export class AdvertisingApiService {
  /** Root API base */
  private readonly root = environment.apiUrl;
  /** Helper to build absolute URLs */
  private url = (path: string) => `${this.root}${path}`;

  constructor(private http: HttpClient) { }

  // =========================
  // Advertising (listing, client, materials, packages)
  // =========================
  getAdvertising(params?: FilterData): Observable<any> {
    return this.http.post<any>(this.url('/advertising'), params);
  }

  getPackageList(): Observable<any> {
    return this.http.get<any>(this.url('/packages'));
  }

  getPackageListWithFilters(url: string): Observable<any> {
    // if 'url' is relative (e.g. '/packages?page=2'), make it absolute:
    const absolute = url.startsWith('http') ? url : this.url(url);
    return this.http.get<any>(absolute);
  }

  getPackageFilterOptions(): Observable<any> {
    return this.http.get<any>(this.url('/packages/filter-options'));
  }

  getClientById(id: number): Observable<any> {
    return this.http.get<any>(this.url(`/advertising/client/${id}`));
  }

  // ---------- Material listing ----------
  getTvMaterials(): Observable<any> {
    return this.http.get<any>(this.url('/materials/list/tv'));
  }
  getRadioMaterials(): Observable<any> {
    return this.http.get<any>(this.url('/materials/list/radio'));
  }
  getBillboardMaterials(): Observable<any> {
    return this.http.get<any>(this.url('/materials/list/billboard'));
  }
  getDigitalMaterials(): Observable<any> {
    return this.http.get<any>(this.url('/materials/list/digital'));
  }

  // Back-compat aliases
  getScriptTv(): Observable<any> {
    return this.getTvMaterials();
  }
  getRadio(): Observable<any> {
    return this.getRadioMaterials();
  }
  getBillboard(): Observable<any> {
    return this.getBillboardMaterials();
  }

  // ---------- Material application CRUD ----------
  createMaterialApplication(data: any): Observable<any> {
    return this.http.post<any>(this.url('/materials'), data);
  }
  getMaterialApplication(id: string): Observable<any> {
    return this.http.get<any>(this.url(`/materials/${id}`));
  }
  updateMaterialApplicationStatus(id: string, data: any): Observable<any> {
    return this.http.patch<any>(this.url(`/materials/${id}/status`), data);
  }
  submitMaterialApplicationForReview(id: string): Observable<any> {
    return this.http.post<any>(this.url(`/materials/${id}/submit`), {});
  }
  getApprovedMaterials(): Observable<any> {
    return this.http.get<any>(this.url('/materials/ready-to-broadcast'));
  }
  checkClientReadyMaterials(clientId: string): Observable<any> {
    return this.http.get<any>(this.url(`/materials/client/${clientId}/ready-to-broadcast`));
  }
  getUserDetails(id: string): Observable<any> {
    return this.http.get<any>(this.url(`/client/${id}`));
  }
  createPackage(formData: any): Observable<any> {
    return this.http.post<any>(this.url('/packages'), formData);
  }

  // =========================
  // TV / Radio / Digital material CRUD (module-specific)
  // =========================
  // TV
  getTvApplications(params?: any): Observable<any> {
    return this.http.get<any>(this.url('/tv-material'), { params });
  }
  getTvApplication(id: number): Observable<any> {
    return this.http.get<any>(this.url(`/tv-material/${id}`));
  }
  createTvApplication(data: any): Observable<any> {
    return this.http.post<any>(this.url('/tv-material'), data);
  }
  updateTvApplication(id: number, data: any): Observable<any> {
    return this.http.put<any>(this.url(`/tv-material/${id}`), data);
  }
  deleteTvApplication(id: number): Observable<any> {
    return this.http.delete<any>(this.url(`/tv-material/${id}`));
  }

  // Radio
  getRadioApplications(params?: any): Observable<any> {
    return this.http.get<any>(this.url('/radio-material'), { params });
  }
  getRadioApplication(id: number): Observable<any> {
    return this.http.get<any>(this.url(`/radio-material/${id}`));
  }
  createRadioApplication(data: any): Observable<any> {
    return this.http.post<any>(this.url('/radio-material'), data);
  }
  updateRadioApplication(id: number, data: any): Observable<any> {
    return this.http.put<any>(this.url(`/radio-material/${id}`), data);
  }
  deleteRadioApplication(id: number): Observable<any> {
    return this.http.delete<any>(this.url(`/radio-material/${id}`));
  }

  // Digital
  getMediaApplications(params?: any): Observable<any> {
    return this.http.get<any>(this.url('/digital-material'), { params });
  }
  getMediaApplication(id: number): Observable<any> {
    return this.http.get<any>(this.url(`/digital-material/${id}`));
  }
  createMediaApplication(data: any): Observable<any> {
    return this.http.post<any>(this.url('/digital-material'), data);
  }
  updateMediaApplication(id: number, data: any): Observable<any> {
    return this.http.put<any>(this.url(`/digital-material/${id}`), data);
  }
  deleteMediaApplication(id: number): Observable<any> {
    return this.http.delete<any>(this.url(`/digital-material/${id}`));
  }

  // ---------- Common workflow for all media types ----------
  submitApplication(mediaType: string, id: number): Observable<any> {
    return this.http.patch<any>(this.url(`/${mediaType}-material/${id}`), { status: 'submitted' });
  }
  reviewApplication(mediaType: string, id: number, data: any): Observable<any> {
    return this.http.post<any>(this.url(`/${mediaType}-material/${id}/review`), data);
  }
  approveApplication(mediaType: string, id: number, remarks?: string): Observable<any> {
    return this.http.patch<any>(this.url(`/${mediaType}-material/${id}`), { status: 'approved', remarks });
  }
  rejectApplication(mediaType: string, id: number, remarks: string): Observable<any> {
    return this.http.patch<any>(this.url(`/${mediaType}-material/${id}`), { status: 'rejected', remarks });
  }

  // =========================
  // Invoices
  // =========================
  getInvoices(params?: any): Observable<any> {
    return this.http.get<any>(this.url('/invoices'), { params });
  }
  getInvoice(id: string): Observable<any> {
    return this.http.get<any>(this.url(`/invoices/${id}`));
  }
  createInvoice(data: any): Observable<any> {
    return this.http.post<any>(this.url('/invoices'), data);
  }
  updateInvoice(id: string, data: any): Observable<any> {
    return this.http.put<any>(this.url(`/invoices/${id}`), data);
  }
  deleteInvoice(id: string): Observable<any> {
    return this.http.delete<any>(this.url(`/invoices/${id}`));
  }
  getApprovedProformas(): Observable<any> {
    return this.http.get<any>(this.url('/invoices/approved-proformas'));
  }
  createInvoiceFromProforma(proformaId: string, data: any): Observable<any> {
    return this.http.post<any>(this.url(`/invoices/from-proforma/${proformaId}`), data);
  }
  getInvoiceStatistics(): Observable<any> {
    return this.http.get<any>(this.url('/invoices/statistics'));
  }

  // =========================
  // Invoice Booking (Admin)
  // =========================
  getInvoiceBookings(params?: any): Observable<any> {
    return this.http.get<any>(this.url('/invoice-booking'), { params });
  }
  getInvoiceBooking(id: string): Observable<any> {
    return this.http.get<any>(this.url(`/invoice-booking/${id}`));
  }
  getInvoiceBookingFilterOptions(): Observable<any> {
    return this.http.get<any>(this.url('/invoice-booking/filter-options'));
  }

  // =========================
  // ====== D U M M Y S ======
  // =========================
  getPackageListDummy() {
    return {
      content: [
        { id: 1, receiptNo: '', contractNo: 'RTM/IKL/2025/001', clientName: 'Media Kreatif Sdn. Bhd.', mediaType: '1', mediaTypeDesc: 'Radio', receiptDate: '', statusId: 1, statusDesc: 'Semak' },
        { id: 2, receiptNo: '', contractNo: 'RTM-PI-2025-00124', clientName: 'Healthy Fit Sdn.Bhd', mediaType: '2', mediaTypeDesc: 'TV', receiptDate: '', statusId: 1, statusDesc: 'Semak' },
        { id: 3, receiptNo: 'RESIT-2025-00125', contractNo: 'RTM/IKL/2025/001', clientName: "D'bakery", mediaType: '2', mediaTypeDesc: 'Radio', receiptDate: '14 Jul 2025', statusId: 2, statusDesc: 'Kemaskini' },
        { id: 4, receiptNo: 'RESIT-2025-00126', contractNo: 'RTM-PI-2025-00124', clientName: 'Mega Kreatif Sdn. Bhd.', mediaType: '4', mediaTypeDesc: 'Media Digital', receiptDate: '13 Jul 2025', statusId: 3, statusDesc: 'Kuiri' },
        { id: 5, receiptNo: 'RESIT-2025-00127', contractNo: 'RTM/IKL/2025/001', clientName: 'Kementerian Komunikasi', mediaType: '3', mediaTypeDesc: 'Billboard', receiptDate: '14 Jul 2025', statusId: 4, statusDesc: 'Telah Bayar' }
      ],
      totalRecords: 5,
    };
  }

  getScriptTvDummy() {
    return {
      content: [
        { id: 1, number: 1, agencyName: 'Media Gemilang Sdn Bhd', applicationType: 'Semakan Skrip', applicationDate: '01 Jul 2025', statusDesc: 'Draf' },
        { id: 2, number: 2, agencyName: 'Studio Kreatif Pro', applicationType: 'Bahan Siap', applicationDate: '28 Jun 2025', statusDesc: 'Dalam Semakan' },
        { id: 3, number: 3, agencyName: 'Xpose Agency', applicationType: 'Semakan Skrip', applicationDate: '12 Jun 2025', statusDesc: 'Dibatalkan' },
        { id: 4, number: 4, agencyName: 'Mawar Merah Sdn Bhd', applicationType: 'Bahan Siap', applicationDate: '08 Jun 2025', statusDesc: 'Lulus' },
      ],
      totalRecords: 4,
    };
  }

  getAdvertisingDetailsDummy() {
    return {
      content: [
        {
          id: 1,
          clientName: 'TechTrend Sdn Bhd',
          applicantName: 'Ahmad Zulkifli',
          applicantPhone: '60198765432',
          applicantEmail: 'ahmad.zulkifli@techtrend.com',
          applicationDate: '01/07/2025',
          adsPlatformId: 1,
          adsPlatformDesc: 'TV',
          adsTitle: 'TechTrend Product Launch',
          adsCategoryId: 1,
          adsCategoryDesc: 'Tempatan',
          adsTypeId: 1,
          adsTypeDesc: 'Temubual',
          languageId: 1,
          languageDesc: 'Bahasa Melayu',
          duration: '120',
          broadcastDate: '05/07/2025',
          stationId: 1,
          stationDesc: 'RTM 1',
          statusId: 1,
          statusDesc: 'Draf',
        },
      ],
      totalRecords: 1,
    };
  }

  getPackageListDummyremainder() {
    return {
      content: [
        { No: 1, NoInvois: 'RD-12345', TarikhInvois: '15 Jul 2025', KodKlienAgensi: 'A2345', NamaKlienAgensi: 'Media Kreatif sdn.Bhd', Channel: 'AI FM', Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 15,000', Status: 'Baharu', Mediatype: 'Radio', No_Result: '-', Tarikh_Resit: '-', Jumlah_Dokumen: '-', Jumlah_Bayaran: 'RM 4,795', No_Rujukan: '48201020A2345', Tarikh_Rujukan: '16 Jul 2025', Status_Resit: 'Terima Bayaran' },
        { No: 2, NoInvois: 'RD-12344', TarikhInvois: '14 Jul 2025', KodKlienAgensi: 'K1234', NamaKlienAgensi: 'Healthy fit sdn.Bhd', Channel: 'TV 3', Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 16,500', Status: 'Baharu', Mediatype: 'Radio', No_Result: '-', Tarikh_Resit: '-', Jumlah_Dokumen: 'RM 4,795', Jumlah_Bayaran: 'RM 4,795', No_Rujukan: '48201020A2332', Tarikh_Rujukan: '16 Jul 2025', Status_Resit: 'Terima Bayaran' },
        { No: 3, NoInvois: 'RD-12346', TarikhInvois: '13 Jul 2025', KodKlienAgensi: 'L1234', NamaKlienAgensi: "D'bakery", Channel: 'Klasik FM', Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 12,000', Status: 'Baharu', Mediatype: 'TV', No_Result: '-', Tarikh_Resit: '-', Jumlah_Dokumen: '-', Jumlah_Bayaran: 'RM 2,000', No_Rujukan: '48201020A2334', Tarikh_Rujukan: '15 Jul 2025', Status_Resit: 'Terima Bayaran' },
        { No: 4, NoInvois: 'RD-12355', TarikhInvois: '12 Jul 2025', KodKlienAgensi: 'A2345', NamaKlienAgensi: 'Media Kreatif sdn.Bhd', Channel: 'TV 1', Bulansiaran: 'May 2025', JumlahInvois: 'RM 12,500', Status: 'Baharu', Mediatype: 'Mobile', No_Result: '-', Tarikh_Resit: '-', Jumlah_Dokumen: 'RM 12,500', Jumlah_Bayaran: 'RM 2,500', No_Rujukan: '48201020A2323', Tarikh_Rujukan: '14 Jul 2025', Status_Resit: 'Terima Bayaran' },
        { No: 5, NoInvois: 'RD-12347', TarikhInvois: '11 Jul 2025', KodKlienAgensi: 'K3456', NamaKlienAgensi: 'Kementrian Komanikasi', Channel: 'TV Okey', Bulansiaran: 'April 2025', JumlahInvois: 'RM 1,200', Status: 'Baharu', Mediatype: 'Radio', No_Result: '-', Tarikh_Resit: '-', Jumlah_Dokumen: 'RM 1,200', Jumlah_Bayaran: 'RM 200', No_Rujukan: '48201020A2312', Tarikh_Rujukan: '13 Jul 2025', Status_Resit: 'Terima Bayaran' },
      ],
      totalRecords: 5,
    };
  }
}
