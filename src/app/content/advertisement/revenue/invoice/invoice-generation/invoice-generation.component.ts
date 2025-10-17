import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputGroupComponent } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { InvoiceapiService } from '../../../../../services/invoice-api-service/invoiveapi.service';
import { ProformaInvoiceService } from '../../../../../services/proforma-invoice/proforma-invoice.service';

@Component({
  selector: 'app-invoice-generation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzCheckboxModule,
    NzButtonModule,
    NzDescriptionsModule,
    NzCardModule,
    NzInputModule,
    NzInputGroupComponent,
    NzIconModule
  ],
  templateUrl: './invoice-generation.component.html',
  styleUrl: './invoice-generation.component.scss'
})
export class InvoiceGenerationComponent implements OnInit {

  contractId: string = '';
  invoiceData: any = {};
  lineItems: any[] = [];

  // Calculation properties
  baseAmount: number = 0;
  subtotal: number = 0;
  commissionEnabled: boolean = false;
  commissionRate: number = 15;
  commissionAmount: number = 0;

  sstEnabled: boolean = false;
  sstRate6: boolean = false;
  sstRate8: boolean = false;
  sst6Amount: number = 0;
  sst8Amount: number = 0;

  roundingAmount: number = 0;
  adjustmentAmount: number = 0;
  amountBeforeRounding: number = 0;
  finalAmount: number = 0;

  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceapiService,
    private proformaService: ProformaInvoiceService,
    private invoiceApiService: InvoiceapiService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.contractId = this.route.snapshot.params['id'];
    console.log('🚀 Invoice Generation Component Initialized');
    this.loadContractData();
  }

  async loadContractData() {
    try {
      if (!this.contractId) {
        this.message.error('Contract ID not provided');
        return;
      }

      console.log('Loading contract data for ID:', this.contractId);

      // Check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        this.message.error('Authentication required. Please login again.');
        return;
      }

      // Load proforma data from API using invoice service
      this.invoiceApiService.getApprovedProformas().subscribe({
        next: (response) => {
          console.log('API Response:', response);

          if (response && response.success && response.data) {
            // Find the specific proforma data by contract ID
            const proformaData = response.data.find((item: any) => item.id == this.contractId);

            if (proformaData) {
              this.invoiceData = {
                kodAgensi: proformaData.agency_code || 'A0224',
                namaAgensi: proformaData.agency_name || 'MOTION MEDIA SERVICES SDN BHD',
                namaKlien: proformaData.agency_name || 'JASMINE FOOD CORPORATION SDN BHD**',
                jenisMedia: proformaData.media_type || 'Radio',
                rangkalan: proformaData.channel || 'RADIO M\'SIA AI FM',
                noInvoice: proformaData.invoice_no || `INV-${Date.now()}`,
                tarikhResit: proformaData.receipt_date ? new Date(proformaData.receipt_date).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
                saluran: proformaData.channel || 'RADIO M\'SIA AI FM',
                bulanSiaran: proformaData.receipt_date ? new Date(proformaData.receipt_date).toLocaleDateString('en-GB') : 'OKTOBER 2024',
                tarikhBil: new Date().toLocaleDateString('en-GB'),
                noAkaunKlien: proformaData.agency_code || 'K0017',
                barang: 'MAKANAN [B01001]', // Default since not in proforma data
                noBil: proformaData.invoice_no || 'BLK-076867',
                noRujukan: proformaData.contract_no || 'BLA-63286',
                jumlahKontrak: proformaData.total_amount || 2500.00,
                packageId: proformaData.package_id || proformaData.id // Use package_id from proforma or fallback to proforma ID
              };

              // Load line items from proforma data
              this.lineItems = [{
                tarikhMasa: proformaData.receipt_date ? new Date(proformaData.receipt_date).toLocaleString('en-GB') : '28/10/2024 08:30:00',
                butirButir: `${proformaData.invoice_no}-${proformaData.agency_name}-INVOICE`,
                zon: 'A',
                saat: '30',
                amaun: proformaData.total_amount || 330.00
              }];

              this.baseAmount = this.invoiceData.jumlahKontrak;
              this.subtotal = this.baseAmount;
              this.calculateFinalAmount();

              console.log('Proforma data loaded successfully');
            } else {
              console.error('Proforma data not found for ID:', this.contractId);
              this.message.error('Contract data not found');
              this.loadDummyData();
            }
          } else {
            console.error('Invalid API response structure:', response);
            this.message.error('Invalid response from server');
            this.loadDummyData();
          }
        },
        error: (error) => {
          console.error('API Error Details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            url: error.url,
            error: error.error
          });

          let errorMessage = 'Error loading contract data';

          if (error.status === 401) {
            errorMessage = 'Authentication failed. Please login again.';
          } else if (error.status === 403) {
            errorMessage = 'Access denied. Insufficient permissions.';
          } else if (error.status === 404) {
            errorMessage = 'Contract not found.';
          } else if (error.status === 0) {
            errorMessage = 'Cannot connect to server. Please check your connection.';
          }

          this.message.error(errorMessage);
          this.loadDummyData();
        }
      });
    } catch (error) {
      console.error('Unexpected error:', error);
      this.message.error('Unexpected error occurred');
      this.loadDummyData();
    }
  }

  loadDummyData() {
    // Fallback dummy data
    this.invoiceData = {
      kodAgensi: 'A0224',
      namaAgensi: 'MOTION MEDIA SERVICES SDN BHD',
      namaKlien: 'JASMINE FOOD CORPORATION SDN BHD**',
      jenisMedia: 'Radio',
      saluran: 'RADIO M\'SIA AI FM',
      bulanSiaran: 'OKTOBER 2024',
      tarikhBil: '11/11/2024',
      noAkaunKlien: 'K0017',
      barang: 'MAKANAN [B01001]',
      noBil: 'BLK-076867',
      noRujukan: 'BLA-63286',
      jumlahKontrak: 2640.00
    };

    this.lineItems = [
      { tarikhMasa: '28/10/2024 08:30:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'A', saat: '30', amaun: 330.00 },
      { tarikhMasa: '28/10/2024 18:10:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'D', saat: '30', amaun: 330.00 },
      { tarikhMasa: '29/10/2024 08:30:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'A', saat: '30', amaun: 330.00 },
      { tarikhMasa: '29/10/2024 18:10:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'D', saat: '30', amaun: 330.00 },
      { tarikhMasa: '30/10/2024 08:03:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'A', saat: '30', amaun: 330.00 },
      { tarikhMasa: '30/10/2024 18:10:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'D', saat: '30', amaun: 330.00 },
      { tarikhMasa: '31/10/2024 08:30:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'A', saat: '30', amaun: 330.00 },
      { tarikhMasa: '31/10/2024 18:10:00', butirButir: '00050015424-R JASMINE FOOD CORPORATION SDN BHD-JASMINE PUSACREAM', zon: 'D', saat: '30', amaun: 330.00 }
    ];

    this.baseAmount = this.invoiceData.jumlahKontrak;
    this.subtotal = this.baseAmount;
    this.calculateFinalAmount();
  }

  onCommissionChange() {
    this.calculateCommission();
    this.calculateFinalAmount();
  }

  onSSTChange() {
    this.calculateSST();
    this.calculateFinalAmount();
  }

  onSST6Change() {
    this.calculateSST6();
    this.calculateFinalAmount();
  }

  onSST8Change() {
    this.calculateSST8();
    this.calculateFinalAmount();
  }

  calculateCommission() {
    if (this.commissionEnabled) {
      this.commissionAmount = (this.subtotal * this.commissionRate) / 100;
    } else {
      this.commissionAmount = 0;
    }
  }

  calculateSST() {
    // Calculate both SST amounts
    this.calculateSST6();
    this.calculateSST8();
  }

  calculateSST6() {
    if (this.sstRate6) {
      let taxableAmount = this.subtotal - this.commissionAmount;
      this.sst6Amount = (taxableAmount * 6) / 100;
    } else {
      this.sst6Amount = 0;
    }
  }

  calculateSST8() {
    if (this.sstRate8) {
      let taxableAmount = this.subtotal - this.commissionAmount;
      this.sst8Amount = (taxableAmount * 8) / 100;
    } else {
      this.sst8Amount = 0;
    }
  }

  calculateFinalAmount() {
    this.calculateCommission();
    this.calculateSST6();
    this.calculateSST8();

    // Calculate total SST amount
    const totalSSTAmount = this.sst6Amount + this.sst8Amount;

    this.amountBeforeRounding = this.subtotal - this.commissionAmount + totalSSTAmount;
    this.finalAmount = this.amountBeforeRounding + this.adjustmentAmount;
  }

  printInvoice() {
    // Print the invoice document
    const printContent = document.getElementById('invoice-document');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Invoice - ${this.invoiceData.noBil || 'BLK-076867'}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .invoice-document { max-width: 800px; margin: 0 auto; }
                .government-header { text-align: center; margin-bottom: 20px; }
                .malaysia-logo { font-size: 24px; margin-bottom: 10px; }
                .header-info h2 { color: #326EB3; margin: 5px 0; }
                .header-info h3 { color: #326EB3; margin: 5px 0; }
                .header-divider { border: 1px solid #ccc; margin: 20px 0; }
                .invoice-title h1 { color: #DC3545; text-align: center; margin: 10px 0; }
                .invoice-title h2 { text-align: center; margin: 10px 0; }
                .client-details { margin: 20px 0; }
                .client-name { font-weight: bold; margin-bottom: 15px; }
                .client-info-grid { display: flex; justify-content: space-between; }
                .line-items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .line-items-table th, .line-items-table td { border: 1px solid #ccc; padding: 8px; text-align: left; }
                .line-items-table th { background-color: #f5f5f5; font-weight: bold; }
                .calculation-summary { margin: 20px 0; }
                .calculation-row { display: flex; justify-content: space-between; margin: 5px 0; }
                .final-total { font-weight: bold; border-top: 2px solid #326EB3; padding-top: 10px; }
                .terms-section { margin-top: 30px; }
                .computer-generated { text-align: center; font-style: italic; margin: 20px 0; }
                .terms-section h4 { color: #326EB3; margin: 15px 0 10px 0; }
                .terms-section ol { margin: 10px 0; }
                .terms-section li { margin: 5px 0; }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  }

  generateInvoice() {
    this.loading = true;

    const invoiceData = {
      bulan_siaran: this.invoiceData.bulanSiaran || new Date().toLocaleDateString('en-GB'),
      invoice_date: new Date().toISOString().split('T')[0], // Today's date
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      base_amount: this.baseAmount,
      commission_rate: this.commissionRate,
      include_commission: this.commissionEnabled,
      sst_rate: this.sstRate8 ? 8 : (this.sstRate6 ? 6 : 0),
      include_sst: this.sstRate6 || this.sstRate8,
      rounding: this.roundingAmount,
      final_amount: this.finalAmount
    };

    // Call the API to create invoice from proforma
    this.invoiceApiService.createInvoiceFromProforma(this.contractId, invoiceData).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('✅ Invoice created successfully:', response);
        console.log('🔍 Full response structure:', JSON.stringify(response, null, 2));

        // Try different possible response structures
        let invoiceId = null;

        if (response.data?.id) {
          invoiceId = response.data.id;
          console.log('📋 Found invoice ID in response.data.id:', invoiceId);
        } else if (response.data?.invoice_id) {
          invoiceId = response.data.invoice_id;
          console.log('📋 Found invoice ID in response.data.invoice_id:', invoiceId);
        } else if (response.id) {
          invoiceId = response.id;
          console.log('📋 Found invoice ID in response.id:', invoiceId);
        } else if (response.invoice_id) {
          invoiceId = response.invoice_id;
          console.log('📋 Found invoice ID in response.invoice_id:', invoiceId);
        }

        // Show success message
        this.message.success('Invoice berjaya dijana!');

        // Navigate to result page (simple like package edit)
        if (invoiceId) {
          console.log('Navigating to result page with params:', {
            resultType: '41', // Invoice generated result type
            invoiceId: invoiceId,
            invoiceNo: response.data?.invoice_no || `INV-${invoiceId}`,
            totalAmount: response.data?.total_amount || 0
          });

          this.router.navigate(['/result/commissioning'], {
            queryParams: {
              resultType: '41',  // Invoice generated result type
              invoiceId: invoiceId,
              invoiceNo: response.data?.invoice_no || `INV-${invoiceId}`,
              totalAmount: response.data?.total_amount || 0
            }
          });
        } else {
          console.error('❌ No invoice ID found in response:', response);
          console.log('🔍 Available response keys:', Object.keys(response));
          this.message.error('Invoice berjaya dijana tetapi ID tidak ditemui. Response: ' + JSON.stringify(response));
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error creating invoice:', error);

        let errorMessage = 'Terdapat ralat semasa menjana invoice. Sila cuba lagi.';

        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 422) {
          errorMessage = 'Data yang dihantar tidak sah. Sila semak maklumat yang diisi.';
        } else if (error.status === 403) {
          errorMessage = 'Anda tidak dibenarkan menjana invoice.';
        } else if (error.status === 404) {
          errorMessage = 'Data tidak dijumpai.';
        }

        this.message.error(errorMessage);
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
  }


  getMediaTypeId(mediaType: string): number {
    // Map media type names to IDs
    const mediaTypeMap: { [key: string]: number } = {
      'TV': 1,
      'Radio': 2,
      'Digital': 3,
      'Print': 4,
      'Outdoor': 5
    };
    return mediaTypeMap[mediaType] || 1; // Default to 1 if not found
  }

  formatCurrency(amount: number): string {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
