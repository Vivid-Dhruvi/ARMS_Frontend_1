import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-proforma-result',
  templateUrl: './proforma-result.component.html',
  styleUrls: ['./proforma-result.component.scss'],
  standalone: true,
  imports: [CommonModule, NzIconModule, NzButtonModule]
})
export class ProformaResultComponent implements OnInit {
  resultData: any = {};

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const resultType = params['type'] || 'success';
      const proformaId = params['id'] || '';

      // Set result data based on type
      this.setResultData(resultType, proformaId);
    });
  }

  setResultData(resultType: string, proformaId: string): void {
    switch (resultType) {
      case 'success':
        this.resultData = {
          mainMessage: 'Proforma Invois telah dijana dan dihantar kepada klien / agensi!',
          subMessage: 'Maklumat Proforma Invois telah berjaya dihantar kepada pengguna untuk tindakan lanjut',
          buttonText: 'Papan Pemuka'
        };
        break;

      case 'error':
        this.resultData = {
          mainMessage: 'Gagal menjana Proforma Invois!',
          subMessage: 'Sila cuba lagi atau hubungi pentadbir sistem',
          buttonText: 'Cuba Lagi',
          secondaryButtonText: 'Papan Pemuka'
        };
        break;

      case 'warning':
        this.resultData = {
          mainMessage: 'Data tidak sah!',
          subMessage: 'Sila semak data yang dimasukkan dan cuba lagi',
          buttonText: 'Cuba Lagi',
          secondaryButtonText: 'Papan Pemuka'
        };
        break;

      case 'info':
        this.resultData = {
          mainMessage: 'Proforma Invois telah dijana sebelum ini!',
          subMessage: 'Proforma Invois ini telah dijana dan boleh dimuat turun',
          buttonText: 'Papan Pemuka'
        };
        break;
    }
  }

  onPrimaryAction(): void {
    if (this.resultData.buttonText === 'Papan Pemuka') {
      this.goToDashboard();
    } else {
      this.goBack();
    }
  }

  onSecondaryAction(): void {
    this.goToDashboard();
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goBack(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
  }
}
