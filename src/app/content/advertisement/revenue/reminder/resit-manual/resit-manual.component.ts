import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NoteCreditDebitApiService } from '../../../../../services/note-credit-debit-api/note-credit-debit-api.service';
import { ReceiptsApiService } from '../../../../../services/receipts-api/receipts-api.service';
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../../components/list-table/list-table.component';
import { FilePreviewComponent } from '../../../../../components/file-preview/file-preview.component';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { treeCollapseMotion } from 'ng-zorro-antd/core/animation';
@Component({
  selector: 'app-resit-manual',
  standalone: true,
  imports: [CommonModule,
      FormsModule,
      ReactiveFormsModule,
      // ListTableComponent,
      NzFormModule,
      NzCheckboxModule,
      ReactiveFormsModule,
      NzButtonModule,
      NzModalModule,
      NzIconModule,
      NzDividerModule,
      NzGridModule,
      NzImageModule,
      NzSelectModule,
      NzInputModule,
      // FilePreviewComponent,
      NzDescriptionsModule,
        ReactiveFormsModule,
      FormsModule,
      NzModalModule,
      NzSelectModule,
      NzInputModule,
      NzGridModule,
      NzFormModule],
  templateUrl: './resit-manual.component.html',
  styleUrl: './resit-manual.component.scss'
})
export class ResitManualComponent {
  receivedRow: any = {};
  selectedJenisResit: string = '';
  jenisResitOptions = [
    { value: 'resit_rasmi', label: 'Resit Rasmi' },
    { value: 'resit_sementara', label: 'Resit Sementara' },
    { value: 'resit_manual', label: 'Resit Manual' }
  ];
recipt_no: any;
date_of_receipt: any;
client_agency_no: any;
name_client_agency: any;
reference_no: any;
type_of_payment: any;
amount: any;
notes: any;
amount_paid: any;
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private noteCreditDebitApi: NoteCreditDebitApiService,
    private receiptsApi: ReceiptsApiService
  ) {
    // Get row data from router state if available
    const nav = this.router.getCurrentNavigation();
    this.receivedRow = nav?.extras?.state?.['data'] || null;
    // You can now use this.receivedRow in your component
  }

showform=true;
  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal = false;
  role: any = 'client';
  userId: any = '';
  usersList: any = [];

  //  Table Headers1
  listData: any = [];
  listData1: any = [];
showForm=false;
showFilterModal = false;
  //  Filter Data
filterData = {
  keywords: '',
  sortBy: 'created_at',
  sortDir: 'desc',
  pageSize: 5,
  pageNumber: 1,
  filters: {
    bulanSiaran: null,
    noKlienAgensi: '',
    namaKlienAgensi: null,
    channel: null,
  },
};
  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;

  resetUserId(navigate = true) {
    this.userId = '';
    if (navigate) {
      this.router.navigate(['dashboard/advertisement_revenue/reminder']);
    }
  }

filterForm!: FormGroup;
originalListData:any=[];
ngOnInit(): void {
  this.filterForm = this.fb.group({
    bulanSiaran: [null],
    namaKlienAgensi: [''],
  });

    this.loadReceiptData();
  }

  loadReceiptData() {
    const receiptId = this.route.snapshot.paramMap.get('id');
    if (receiptId && receiptId !== 'new') {
      this.receiptsApi.getReceipt(receiptId).subscribe({
        next: (response) => {
          if (response.status && response.data) {
            this.populateFormWithReceiptData(response.data);
          }
        },
        error: (error) => {
          console.error('Error loading receipt:', error);
        }
      });
    }
  }

  populateFormWithReceiptData(data: any) {
    this.recipt_no = data.receipt_number;
    this.date_of_receipt = data.receipt_date;
    this.client_agency_no = data.client_code;
    this.name_client_agency = data.client_name;
    this.reference_no = data.reference_number;
    this.type_of_payment = data.payment_type;
    this.amount = data.amount;
    this.notes = data.notes;
    this.amount_paid = data.total_paid_amount;
    this.selectedJenisResit = data.receipt_type;
  }

  //  Table Params Change
  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    // this.getUsersList(); // Call your API with the updated filterData
  }

goToBorangNotaKredit() {
  // Example: if you want to pass selected row ID
  const selectedRow = this.listData1[0]; // or track currently selected row
  this.router.navigate(
    ['/dashboard/advertisement_revenue/borang-nota-kredit', selectedRow.No],
    { state: { data: selectedRow } }
  );
}
successScreen = false;
successData = {
  heading: '',
  text: '',
  buttonText: ''
};

goToDashboard() {
  this.router.navigate(['/dashboard']);
}
 confirmsave(): void {
  this.modal.confirm({
    nzTitle: 'Adakah anda pasti?',
    nzContent: 'Adakah anda pasti ingin simpan resit ini ?',
    nzOkText: 'Ya',
    nzOkType: 'primary',
    nzOnOk: () => {
      this.saveReceipt();
    },
    nzCancelText: 'Tidak',
    nzOnCancel: () => {
      console.log('Simpan dibatalkan');
    }
  });
}

hantar(): void {
  this.modal.confirm({
    nzTitle: 'Hantar Resit',
    nzContent: 'Adakah anda pasti ingin hantar resit ini?',
    nzOkText: 'Ya',
    nzOkType: 'primary',
    nzOnOk: () => {
      this.saveReceiptToDB();
    },
    nzCancelText: 'Tidak'
  });
}

saveReceiptToDB() {
  const receiptData = {
    receipt_number: this.recipt_no,
    receipt_date: this.date_of_receipt,
    client_code: this.client_agency_no,
    client_name: this.name_client_agency,
    reference_number: this.reference_no,
    payment_type: this.type_of_payment,
    amount: this.amount,
    notes: this.notes,
    total_paid_amount: this.amount_paid,
    receipt_type: this.selectedJenisResit,
    currency: 'RM',
    status: 'issued'
  };
  console.log('Saving receipt data:', receiptData);
  const receiptId = this.route.snapshot.paramMap.get('id');
  const apiCall = receiptId && receiptId !== 'new'
    ? this.receiptsApi.updateReceipt(receiptId, receiptData)
    : this.receiptsApi.createReceipt(receiptData);

  apiCall.subscribe({
    next: (response) => {
      console.log('Receipt saved successfully:', response);
      if (response.status) {
        this.successScreen = true;
        this.successData = {
          heading: `Resit ${response.data.receipt_number} telah berjaya dihantar!`,
          text: 'Resit telah berjaya disimpan ke dalam pangkalan data',
          buttonText: 'Papan Pemuka'
        };
      }
    },
    error: (error) => {
      console.error('Error saving receipt:', error);
      this.modal.error({
        nzTitle: 'Ralat',
        nzContent: 'Gagal menyimpan resit. Sila cuba lagi.'
      });
    }
  });
}

saveReceipt() {
  const receiptData = {
    receipt_number: this.recipt_no,
    receipt_date: this.date_of_receipt,
    client_code: this.client_agency_no,
    client_name: this.name_client_agency,
    reference_number: this.reference_no,
    payment_type: this.type_of_payment,
    amount: this.amount,
    notes: this.notes,
    total_paid_amount: this.amount_paid,
    receipt_type: this.selectedJenisResit
  };

  const receiptId = this.route.snapshot.paramMap.get('id');
  const apiCall = receiptId && receiptId !== 'new'
    ? this.receiptsApi.updateReceipt(String(receiptId), receiptData)
    : this.receiptsApi.createReceipt(receiptData);

  apiCall.subscribe({
    next: (response) => {
      if (response.status) {
        this.successScreen = true;
        this.successData = {
          heading: `Resit ${response.data.receipt_number} telah berjaya dicipta !`,
          text: 'Resit untuk pembayaran telah berjaya dijana dan hantar kepada pengguna',
          buttonText: 'Papan Pemuka'
        };
      }
    },
    error: (error) => {
      console.error('Error saving receipt:', error);
    }
  });
}


}






