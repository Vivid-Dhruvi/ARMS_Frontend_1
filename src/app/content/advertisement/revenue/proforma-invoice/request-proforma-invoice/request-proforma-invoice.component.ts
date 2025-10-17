import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProformaInvoiceService } from '../../../../../services/proforma-invoice/proforma-invoice.service';
import { ListTableComponent } from '../../../../../components/list-table/list-table.component';

@Component({
  selector: 'app-request-proforma-invoice',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzDatePickerModule,
    NzButtonModule,
    NzGridModule,
    NzCardModule,
    ListTableComponent
  ],
  templateUrl: './request-proforma-invoice.component.html',
  styleUrl: './request-proforma-invoice.component.scss'
})
export class RequestProformaInvoiceComponent implements OnInit {
  
  requestForm!: FormGroup;
  loading = false;
  loadingState = false;
  selectedPackage: any = null;
  
  // Package selection properties
  packageListData: any[] = [];
  packageTableHeaders: any[] = [
    { title: 'No', key: 'no', sortable: true, filterable: false, chips: false },
    { title: 'Nama Pakej', key: 'packageName', sortable: true, filterable: false, chips: false },
    { title: 'Jenis Media', key: 'mediaType', sortable: true, filterable: false, chips: true },
    { title: 'Saluran', key: 'channel', sortable: true, filterable: false, chips: true },
    { title: 'Tarikh Mula', key: 'startDate', sortable: true, filterable: false, chips: false },
    { title: 'Tarikh Tamat', key: 'endDate', sortable: true, filterable: false, chips: false },
    { title: 'Jumlah', key: 'amount', sortable: true, filterable: false, chips: false }
  ];
  
  packageTableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    total: 0,
    bordered: true,
    size: 'middle' as const
  };
  
  packageRowActions = [
    {
      label: 'Pilih',
      icon: 'check',
      callback: (row: any) => this.selectPackage(row)
    }
  ];

  mediaTypeOptions = [
    { value: 'radio', label: 'Radio' },
    { value: 'tv', label: 'TV' },
    { value: 'billboard', label: 'Billboard' },
    { value: 'digital', label: 'Digital Media' }
  ];

  channelOptions = [
    { value: 'ai_fm', label: 'AI FM' },
    { value: 'tv3', label: 'TV 3' },
    { value: 'klasik_fm', label: 'Klasik FM' },
    { value: 'tv1', label: 'TV 1' },
    { value: 'tv_okey', label: 'TV Okey' },
    { value: 'facebook_ads', label: 'Facebook Ads' },
    { value: 'plus_highway', label: 'Lebuhraya PLUS' }
  ];

  clientOptions = [
    { value: 'media_kreatif', label: 'Media Kreatif Sdn.Bhd' },
    { value: 'healthy_fit', label: 'Healthy Fit Sdn.Bhd' },
    { value: 'dbakery', label: 'D\'bakery' },
    { value: 'screen_asia', label: 'ScreenAsia' },
    { value: 'andalusia', label: 'Andalusia' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private message: NzMessageService,
    private proformaService: ProformaInvoiceService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadPackages();
  }

  initForm(): void {
    this.requestForm = this.fb.group({
      mediaType: [null, [Validators.required]],
      channel: [null, [Validators.required]],
      clientId: [null, [Validators.required]],
      clientName: [null, [Validators.required]],
      broadcastMonth: [null, [Validators.required]],
      estimatedAmount: [null, [Validators.required, Validators.min(0)]],
      description: [null],
      requestDate: [new Date(), [Validators.required]]
    });
  }

  onMediaTypeChange(mediaType: string): void {
    // Update channel options based on media type
    this.requestForm.get('channel')?.setValue(null);
    
    if (mediaType === 'radio') {
      this.channelOptions = [
        { value: 'ai_fm', label: 'AI FM' },
        { value: 'klasik_fm', label: 'Klasik FM' }
      ];
    } else if (mediaType === 'tv') {
      this.channelOptions = [
        { value: 'tv3', label: 'TV 3' },
        { value: 'tv1', label: 'TV 1' },
        { value: 'tv_okey', label: 'TV Okey' }
      ];
    } else if (mediaType === 'billboard') {
      this.channelOptions = [
        { value: 'plus_highway', label: 'Lebuhraya PLUS' }
      ];
    } else if (mediaType === 'digital') {
      this.channelOptions = [
        { value: 'facebook_ads', label: 'Facebook Ads' }
      ];
    }
  }

  onClientChange(clientId: string): void {
    const selectedClient = this.clientOptions.find(c => c.value === clientId);
    if (selectedClient) {
      this.requestForm.get('clientName')?.setValue(selectedClient.label);
    }
  }

  onSubmit(): void {
    if (this.requestForm.valid) {
      this.loading = true;
      
      const formData = this.requestForm.value;
      
      // Prepare data for API call
      const requestData = {
        package_id: formData.clientId, // Assuming clientId maps to package_id
        agency_id: localStorage.getItem('user_id'),
        media_type: formData.mediaType,
        channel: formData.channel,
        broadcast_month: formData.broadcastMonth,
        estimated_amount: formData.estimatedAmount,
        description: formData.description,
        request_date: formData.requestDate
      };

      // Call real API
      this.proformaService.createProformaRequest(requestData).subscribe({
        next: (response: any) => {
          this.loading = false;
          console.log('Proforma Request Response:', response);
          
          if (response && response.success) {
            this.message.success('Proforma Invoice request submitted successfully!');
            this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
          } else {
            this.message.error(response?.message || 'Failed to submit proforma request');
          }
        },
        error: (error) => {
          this.loading = false;
          console.error('Proforma Request Error:', error);
          this.message.error('Failed to submit proforma request. Please try again.');
        }
      });

    } else {
      this.message.error('Please fill in all required fields');
      Object.values(this.requestForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
  }

  // Package selection methods
  selectPackage(packageData: any): void {
    this.selectedPackage = packageData;
    console.log('Selected package:', packageData);
    
    // Pre-fill form with package data
    this.requestForm.patchValue({
      mediaType: packageData.mediaType,
      channel: packageData.channel,
      clientId: packageData.clientId || 'default',
      clientName: packageData.clientName || 'Default Client',
      estimatedAmount: packageData.amount || 0,
      requestDate: new Date()
    });
  }

  goBackToPackageSelection(): void {
    this.selectedPackage = null;
    this.requestForm.reset();
  }

  onTableQueryParamsChange(params: any): void {
    // Handle table pagination/sorting
    console.log('Table params changed:', params);
  }

  loadPackages(): void {
    this.loading = true;
    
    // Mock package data - replace with actual API call
    setTimeout(() => {
      this.packageListData = [
        {
          no: 1,
          id: 1,
          packageName: 'Radio Package A',
          mediaType: 'Radio',
          channel: 'RTM1',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          amount: 'RM 10,000',
          clientId: 'client1',
          clientName: 'Test Client'
        },
        {
          no: 2,
          id: 2,
          packageName: 'TV Package B',
          mediaType: 'TV',
          channel: 'TV3',
          startDate: '2024-02-01',
          endDate: '2024-11-30',
          amount: 'RM 15,000',
          clientId: 'client2',
          clientName: 'Test Client 2'
        }
      ];
      this.packageTableProperties.total = this.packageListData.length;
      this.loading = false;
    }, 1000);
  }
}
