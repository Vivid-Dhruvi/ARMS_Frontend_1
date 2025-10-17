import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonComponent } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-advertisement-material',
  standalone: true,
  imports: [
    CommonModule,
    NzButtonComponent
  ],
  templateUrl: './advertisement-material.component.html',
  styleUrl: './advertisement-material.component.scss'
})
export class AdvertisementMaterialComponent implements OnInit {
  resultData: string = ''; // Default value
  resultText: { heading: string; text: string } = { heading: 'Keputusan', text: '' };
  commissionId: any;
  buttonText: string = 'Seterusnya'; // Default button text
  customMessage: string = ''; // Custom message from query params

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(queryParams => {
      this.resultData = queryParams['resultType'] || 'success';
      this.customMessage = queryParams['message'] || '';
      this.resultText = this.setResultText();
      this.buttonText = this.setButtonText();
      this.commissionId = queryParams['advertisementId'] || null;
      console.log(queryParams);
    });
  }

  // Function to get URL query parameters
  getQueryParams(): { [key: string]: string } {
    const params: { [key: string]: string } = {};
    this.activatedRoute.queryParams.subscribe(queryParams => {
      Object.keys(queryParams).forEach(key => {
        params[key] = queryParams[key];
      });
    });
    return params;
  }

  setResultText() {
    // If there's a custom message, use it
    if (this.customMessage) {
      return { heading: this.customMessage, text: '' };
    }

    switch (this.resultData) {
      case '1': // Pelanggan - Lulus
        return { heading: 'Permohonan anda telah dihantar untuk semakan !', text: 'Sila semak emel untuk maklumat lanjut' };
      case '2': // Pelanggan - Ditolak
        return { heading: 'Maaf, permohonan semakan skrip anda perlu dipinda', text: 'Sila semak emel untuk maklumat lanjut' };
      case '3': // Pelanggan - Lulus
        return { heading: 'Tahniah, Permohonan Semakan Skrip anda berjaya lulus untuk ke siaran', text: 'Sila cetak surat kelulusan anda untuk proses seterusnya' };
      case '4': // CP Penyedia - Diluluskan
        return { heading: 'Permohonan Semakan Skrip telah berjaya dihantar untuk semakan kelulusan !', text: 'Sila semak emel untuk maklumat lanjut' };
      case '5': // CP Penyedia Semakan Bahan Iklan - Ditolak
        return { heading: 'Permohononan Semakan Skrip telah hantar untuk dipinda oleh pelanggan !', text: 'Sila semak emel untuk maklumat lanjut' };
      case '6': // CP Pelulus Semakan Bahan Iklan - Diluluskan
        return { heading: 'Permohonan Semakan Skrip berjaya untuk semakan kelulusan !', text: 'Sila jana surat kelulusan untuk pelanggan' };
      case '7': // MODUL PELARASAN KREDIT -  PEMBATALAN (KLIEN)
        return { heading: 'Permohonan pembatalan pakej iklan anda berjaya dihantar !', text: 'Sila semak emel anda untuk maklumat lanjut' };
      case '8': // MODUL PELARASAN KREDIT -  PEMBATALAN (KLIEN)
        return { heading: 'Permohonan ini dalam proses pembayaran !', text: 'Permohonan ini dalam proses pembayaran dan telah hantar ke pelulus untuk semakan' };
      case '9': // MODUL PELARASAN KREDIT -  PEMBATALAN (KLIEN)
        return { heading: 'Permohonan ini tidak diluluskan kerana tempahan ini telah disiarkan !', text: 'Permohonan ini telah disemak, tempahan ini disiarkan pada 30 mei 2025' };
      case '10': //MODUL PELARASAN KREDIT -  PEMBAYARAN BALIK (KLIEN)
       return { heading: 'Permohonan ini berjaya dihantar !', text: 'Sila semak emel anda untuk maklumat lanjut' };
       case '11': //MODUL PELARASAN KREDIT -  PEMBAYARAN BALIK ( BPP )
        return { heading: 'Ulasan BPP telah dihantar !', text: 'Sila semak emel anda untuk maklumat lanjut' };
       case '12': //MODUL PELARASAN KREDIT -  PEMBAYARAN BALIK ( PELULUS )
        return { heading: 'Maklumat telah dihantar untuk semakan BPP !', text: 'Sila semak emel anda untuk maklumat lanjut' };
       case '13': //MODUL PELARASAN KREDIT -  PEMBAYARAN BALIK ( PELULUS )
        return { heading: 'Maklumat telah dihantar untuk semakan agensi / klien !', text: 'Sila semak emel anda untuk maklumat lanjut' };
       case '14': //2 Bank gaurantee submit by agency
        return { heading: 'Tahniah, Maklumat Jaminan Bank anda telah berjaya dihantar untuk disemak!', text: 'Sila semak emel untuk semakan permohonan anda' };
      case '15': //Module 6 Pakej provider submitted
        return { heading: 'Permohonan berjaya dihantar !', text: 'Permohonan ini dalam proses pembayaran dan telah hantar ke pelulus untuk semakan' };
      case '16': //Module 6 Pakej approved by approver
        return { heading: 'Permohonan ini telah diluluskan dan berjaya dihantar untuk tindakan admin !', text: 'Permohonan ini telah disemak, status dalam penjadualan, tempahan ini belum disiarkan' };
      case '17': //Module 6 Pakej approver completed 1
        return { heading: 'Maklumat telah berjaya disahkan !', text: 'Notifikasi refund akan dihantar kepada klien' };
      case '18': //Module 6 Pakej approver completed 2
        return { heading: 'Maklumat telah berjaya disahkan !', text: 'Baki deposit telah dikreditkan ke dalam hasil' };
      case '19': //Module 6 Pakej approver completed 3
        return { heading: 'Maklumat telah berjaya disahkan !', text: 'Baki deposit akan dibawa ke hadapan untuk transaksi seterusnya' };
       case '20': //MODUL PELARASAN KREDIT -  PEMBAYARAN BALIK ( BPP )
        return { heading: 'Ulasan BPP telah dihantar !', text: 'Ulasan telah dihantar untuk semakan ' };
      case '21':
        return { heading: 'Surat baki deposit berjaya dijana !', text: 'Notifikasi telah dihantar kepada klien untuk tindakan selanjutnya' };
      default:
        return { heading: 'Keputusan', text: '' };
    }
  }

  setButtonText(): string {
    switch (this.resultData) {
      case '3': // Pelanggan - Lulus
        return 'Cetak Surat Kelulusan';
      case '6': // CP Pelulus Semakan Bahan Iklan - Diluluskan
        return 'Jana Surat Kelulusan';
      case '7': // Penalty - Hantar
        return 'Dashboard';
      case '8': // Penalty - Simpan
        return 'Dashboard';
      case '9': // Penalty - Bayar
        return 'Dashboard';
      default:
        return 'Papan Pemuka';
    }
  }

  onButtonClick() {
    if (this.resultData === '3' || this.resultData === '6') {
      this.router.navigate(['/download-pdf'], { queryParams: { advertisementId: this.commissionId } });
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}
