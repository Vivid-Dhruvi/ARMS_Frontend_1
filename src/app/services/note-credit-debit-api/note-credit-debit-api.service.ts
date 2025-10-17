import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';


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
export class NoteCreditDebitApiService {
  constructor(private http:HttpClient) { }

  getNoteCreditDebit(params?: any): Observable<any> {
    return this.http.get<any>(`/note-credit-debit`, { params });
  }

  createNoteCreditDebit(params?: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit`, params);
  }

  // Workflow API methods
  performRtmReview(type: string, id: string, data: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit/${type}/${id}/rtm-review`, data);
  }

  performPreparerProcess(type: string, id: string, data: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit/${type}/${id}/preparer-process`, data);
  }

  performApproverAction(type: string, id: string, data: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit/${type}/${id}/approver-approve`, data);
  }

  performCustomerPayment(type: string, id: string, data: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit/${type}/${id}/customer-payment`, data);
  }

  generateReceipt(type: string, id: string, data: any): Observable<any> {
    return this.http.post<any>(`/note-credit-debit/${type}/${id}/generate-receipt`, data);
  }

// getPackageListDummy() {
//    return {
//      content: [
//         { id: 1,  mediatype: 'Radio', Channel: 'AI FM', clientcode: 'A123', ClientName: 'Healthy', receiptDate: 'Jul 2025', statusId: 1, statusDesc: 'Semak', },
//         { id: 2,  mediatype: 'Radio', Channel: 'FM', clientcode: 'B345', ClientName: 'Don Media', receiptDate: 'Jun 2025', statusId: 1, statusDesc: 'Semak', },
//         { id: 3,  mediatype: 'TV', Channel: 'AV 1', clientcode: "D985", ClientName: 'MediaTech', receiptDate: '14 Jul 2025', statusId: 2, statusDesc: 'Kemaskini', },
//         { id: 4,  mediatype: 'Mobile', Channel: 'MP', clientcode: 'M566', ClientName: 'Meha', receiptDate: '13 Jul 2025', statusId: 3, statusDesc: 'Kuiri', },
//         { id: 5,  mediatype: 'TV', Channel: 'TV2', clientcode: 'K678', ClientName: 'Mega', receiptDate: '14 Jul 2025', statusId: 4, statusDesc: 'Telah Bayar', } ],
//         totalRecords:5, };

// }

getPackageListDummy() {
    return {
    content: [
    {No: 1, NoInvois: 'RD-12345', TarikhInvois: '15 Jul 2025', KodKlienAgensi: 'A2345', NamaKlienAgensi: 'Media Kreatif sdn.Bhd', Channel: 'AI FM' , Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 15,000', Status: 'Baharu',Mediatype:'Radio',Jenis_Pindan:'Nota Kredit',Bulan_Siaran:'Jul 2025',No_Nota_Kredit:'NKR-12345',Status_Nota_Kredit:'Menunggu Kelulusan',Tarikh_Invois_client:'15 August 2025',Bulan_Siaran_client:'Jul 2025',Jumlah_Invois_Client:'RM 465.00',
Status_Nota_Kredit_Client:'Belum Bayar'
},
    {No: 2, NoInvois: 'RD-12344', TarikhInvois: '14 Jul 2025', KodKlienAgensi: 'K1234', NamaKlienAgensi: 'Healthy fit sdn.Bhd', Channel: 'TV 3' , Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 16,500', Status: 'Baharu',Mediatype:'Radio',Jenis_Pindan:'Nota Debit',Bulan_Siaran:'Jul 2025',No_Nota_Kredit:'NKR-00011',Status_Nota_Kredit:'Menunggu Kelulusan',Tarikh_Invois_client:'30 Jul 2025',Bulan_Siaran_client:'Jul 2025',Jumlah_Invois_Client:'RM 1500.00',Status_Nota_Kredit_Client:'Belum Bayar'},
    {No: 3, NoInvois: 'RD-12346', TarikhInvois: '13 Jul 2025', KodKlienAgensi: 'L1234', NamaKlienAgensi: 'D\'bakery', Channel: 'Klasik FM' , Bulansiaran: 'Jul 2025', JumlahInvois: 'RM 12,000', Status: 'Baharu',Mediatype:'TV',Jenis_Pindan:'Nota Kredit',No_Nota_Kredit:'NKR-12344',Bulan_Siaran:'Jun 2025',Status_Nota_Kredit:'Kemaskini',Tarikh_Invois_client:'29 Jul 2025',Bulan_Siaran_client:'Jun 2025',Jumlah_Invois_Client:'RM 885.00',Status_Nota_Kredit_Client:'Lulus'},
    {No: 4, NoInvois: 'RD-12355', TarikhInvois: '12 Jul 2025', KodKlienAgensi: 'A2345', NamaKlienAgensi: 'Media Kreatif sdn.Bhd', Channel: 'TV 1' , Bulansiaran: 'May 2025', JumlahInvois: 'RM 12,500', Status: 'Baharu',Mediatype:'Mobile',Jenis_Pindan:'Nota Debit',No_Nota_Kredit:'NKR-00010',Bulan_Siaran:'Jun 2025',Status_Nota_Kredit:'Kuiri',Tarikh_Invois_client:'26 Jul 2025',Bulan_Siaran_client:'May 2025',Jumlah_Invois_Client:'RM 465.00',Status_Nota_Kredit_Client:'kuiri'},
    {No: 5, NoInvois: 'RD-12347', TarikhInvois: '11 Jul 2025', KodKlienAgensi: 'K3456', NamaKlienAgensi: 'Kementrian Komanikasi', Channel: 'TV Okey' , Bulansiaran: 'April 2025', JumlahInvois: 'RM 1,200', Status: 'Baharu',Mediatype:'Radio',Jenis_Pindan:'Nota Kredit',No_Nota_Kredit:'NKR-1222',Bulan_Siaran:'Jun 2025',Status_Nota_Kredit:'Lulus',Tarikh_Invois_client:'20 Jul 2025',Bulan_Siaran_client:'April 2025',Jumlah_Invois_Client:'RM 1500.00',Status_Nota_Kredit_Client:'Telah Bayar'},
    ],
    totalRecords: 5,
  };
}


getCiptaListDummy(){
  return{
    content:[
      {No: 1, NamaKlien:'Jin Bin',Tarikhkontrak:'08 Mac 2025',Tempohproforma:['Jul 2025','Ogos 2025','Sept 2025'],Jumlahkasar:'RM 2,000.00',komisen:'RM 150.00',sst:'RM 80.00',Jumlahbersih:'RM 1,930.00'},
      {No: 2, NamaKlien:'ScreenAsia',Tarikhkontrak:'07 Jan 2025',Tempohproforma:['Jul 2025','Ogos 2025','Sept 2025'],Jumlahkasar:'RM 3,000.00',komisen:'RM 150.00',sst:'RM 80.00',Jumlahbersih:'RM 2,930.00'},
      {No: 3, NamaKlien:'Andalusia',Tarikhkontrak:'06 Jan 2025',Tempohproforma:['Jul 2025','Ogos 2025','Sept 2025'],Jumlahkasar:'RM 1,000.00',komisen:'RM 150.00',sst:'RM 80.00',Jumlahbersih:'RM 930.00'},],
      totalRecords:3};
}


getCiptaNotekreditLIst(){
  return{
    content:[
      {No:1,Nokontrak:'001234-R',zon:'A',saat:30,amaun:'RM 330.00'},
      {No:2,Nokontrak:'0012345-R',zon:'B',saat:30,amaun:'RM 360.00'},
      {No:3,Nokontrak:'00123456-R',zon:'C',saat:15,amaun:'RM 200.00'},
    ],totalRecords:3
  }
}


getBoragNotakreditDummy(){
  return{
    content:[
      {maklumatinvois:'Jumlah',jumlahasaiinvois:'RM 2000.00',Pindaan:'RM 500.00',jumlahperlubayar:'RM 1,500.00'},
      {maklumatinvois:'Komisen (-)',jumlahasaiinvois:'RM 300.00',Pindaan:'RM 75.00',jumlahperlubayar:'RM 225.00'},
      {maklumatinvois:'SST (+)',jumlahasaiinvois:'RM 160.00',Pindaan:'RM 40.00',jumlahperlubayar:'RM 120.00'},
      {maklumatinvois:'Jumlah Keseluruhan',jumlahasaiinvois:'RM 300.00',Pindaan:'RM 465.00',jumlahperlubayar:'RM 1,395.00'},
    ],totalRecords:4
  }
}

paymentINformation(){
  return{
    content:[
      {No:1,No_Dokumen:'D-12345',Tarikh_cilent:'31 Jul 2025',Bulan_Siaran_client:'Ogos 2025',Saluran_client:'Hits FM ',Tunggakan_client:'RM 330.00'},
      {No:2,No_Dokumen:'D-23456',Tarikh_cilent:'30 Jul 2025',Bulan_Siaran_client:'Ogos 2025',Saluran_client:'AI FM',Tunggakan_client:'RM 360.00'},
      {No:3,No_Dokumen:'D-34567',Tarikh_cilent:'29 Jul 2025',Bulan_Siaran_client:'Ogos 2025',Saluran_client:'FM 1',Tunggakan_client:'RM 200.00'},
    ],totalRecords:3
  }
}



}
