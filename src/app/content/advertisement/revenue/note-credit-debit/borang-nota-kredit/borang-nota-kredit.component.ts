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

// api imports
// import { UsersApiService } from '../../../../../services/usersApi/users-api.service';
import { NoteCreditDebitApiService } from '../../../../../services/note-credit-debit-api/note-credit-debit-api.service';

// components
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../../components/list-table/list-table.component';
import { FilePreviewComponent } from '../../../../../components/file-preview/file-preview.component';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
@Component({
  selector: 'app-borang-nota-kredit',
  standalone: true,
  imports: [
    ListTableComponent,
    CommonModule,
    FormsModule,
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
    FilePreviewComponent,
    NzDescriptionsModule
  ],
  templateUrl: './borang-nota-kredit.component.html',
  styleUrl: './borang-nota-kredit.component.scss'
})
export class BorangNotaKreditComponent implements OnInit {
  invoiceData: any;
  message: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private noteCreditDebitApi: NoteCreditDebitApiService
  ) {
    // Way 1: via route param
    const id = this.route.snapshot.paramMap.get('id');

    // Way 2: via router state
    const nav = this.router.getCurrentNavigation();
    this.invoiceData = nav?.extras?.state?.['data'] || {};
  }

    formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal = false;
  formdata:any={};

  role: any = 'client';
  userId: any = '';
  usersList: any = [];

  
  // 🔹 Table Headers
  tableHeaders: TableHeader[] = [
    { title: 'Maklumat Invois', key: 'maklumatinvois', sortable: false, filterable: false },
    { title: 'Jumlah Asai Invois', key: 'jumlahasaiinvois', sortable: false, filterable: false },
    {title: 'Pindaan',key: 'Pindaan',sortable: false,filterable: false},
    { title: 'Jumlah Perlu Bayar', key: 'jumlahperlubayar',sortable: false,filterable: false},
  ];

  listData: any = [];
  listData1: any = [];
  listData2: any = [];
  listData3: any = [];

    showInvoiceDetails(row: any) {
    // Use a unique field from your row, e.g., NoInvois
    this.userId = row.NoInvois;

    // Populate formData with details for display
   this.formData = {
  noinvois:row.NoInvois,
  agencycode: row.KodKlienAgensi,
  agencyName: row.NamaKlienAgensi,
  jennismedia: row.Mediatype,
  saluran: row.Channel,
  clientName: row.NamaKlien,
  tarikhKontrak: row.TarikhInvois,
  tempohKontrak: row.TempohKontrak,
  jumlahKontrak: row.JumlahKontrak,
  jumlahTelahBil: row.JumlahTelahBil,
  jumlahBelumBil: row.JumlahBelumBil
};

  }


  showInvoice(row: any) {
    // pick jumlah either from Jumlahkasar or JumlahInvois
  const jumlahStr = row.Jumlahkasar || row.JumlahInvois || '0';

  // remove RM and commas → convert to number
  const jumlah = parseFloat(
    jumlahStr.toString().replace(/RM|,/g, '').trim()
  ) || 0;

  const half = jumlah / 2;
  this.formdata = {
    agencycode: row.KodKlienAgensi || '-',   // from getPackageListDummy()
    agencyName: row.NamaKlienAgensi || '-',
    jennismedia: row.Mediatype || '-',
    saluran: row.Channel || '-',
    clientName: row.NamaKlien || '-',        // from getCiptaListDummy()
    tarikhKontrak: row.Tarikhkontrak || row.TarikhInvois || '-',
    tempohKontrak: row.Tempohproforma ? row.Tempohproforma.join(', ') : '-',
    // jumlahKontrak: row.Jumlahkasar || row.JumlahInvois || '-',
    jumlahKontrak: jumlahStr,
    jumlahTelahBil: half > 0 ? `RM ${half.toFixed(2)}` : '-',
    jumlahBelumBil: half > 0 ? `RM ${half.toFixed(2)}` : '-',
   // if available later
  };
}
  tableProperties1: TableProperties = {
    showPagination: false,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: false,
    chipsColor: {
      Status: {
        Baharu: '#477DBB', // text color
      },
    },
    chipsBackground: {
      Status: {
        Baharu: '#D6E1EF', // background color
      },
    },
    total: 0,
  };
 tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    searchable: true,
    customButtons: [
      {
        label: 'Penapis',
        type: 'primary',
        // icon: 'filter',
        action: () => { console.log("fillter clicked")
          // this.showFilterModal = true;
        },
      },
      {
        label: '+ Cipta Nota Depit',
        type: 'primary',
        action: () => console.log('Add clicked'),
      },
    ],
    
    total: 0,
  };
  // 🔹 Filter Data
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

  // // ✅ Set User
  // setUserId(id: any, navigate = true) {
  //   this.userId = id;
  //   if (navigate) {
  //     this.router.navigate(['/dashboard/note-credit-debit', id]);
  //   }
  // }

  // ✅ Reset User
  resetUserId(navigate = true) {
    this.userId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/note_credit_debit']);
    }
  }

    // ✅ Reset Filters
  resetFilters() {
    this.filterData.filters = {
      bulanSiaran: null,
      noKlienAgensi: '',
      namaKlienAgensi: null,
      channel: null,
    };
    this.filterData.keywords = '';
    // this.showFilterModal = false;
  }

  
  ngOnInit(): void {
    // Load real data from backend API
    this.loadInvoiceData();
    this.loadContractDetails();
    this.loadCreditNoteDetails();
    this.loadAmendmentDetails();
  }

  /**
   * Load invoice data from backend API
   */
  loadInvoiceData() {
    const invoiceId = this.route.snapshot.paramMap.get('id');
    if (invoiceId) {
      // Load specific invoice data from backend
      // this.invoiceApiService.getInvoiceById(invoiceId).subscribe(...)
      this.listData = [];
      this.tableProperties.total = 0;
    }
  }

  /**
   * Load contract details from backend API
   */
  loadContractDetails() {
    // Load real contract data from backend
    this.listData1 = [];
    this.tableProperties1.total = 0;
  }

  /**
   * Load credit note details from backend API
   */
  loadCreditNoteDetails() {
    // Load real credit note data from backend
    this.listData2 = [];
    this.tableProperties.total = 0;
  }

  /**
   * Load amendment details from backend API
   */
  loadAmendmentDetails() {
    // Load real amendment data from backend
    this.listData3 = [];
    this.tableProperties1.total = 0;
  }

  // ✅ Table Params Change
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







successScreen = false;
successData = {
  heading: '',
  text: '',
  buttonText: ''
};
confirmsend(): void {
  this.modal.confirm({
    nzTitle: 'Adakah anda pasti?',
    nzContent: 'Adakah anda pasti ingin hantar nota kredit ini ?',
    nzOkText: 'Ya',
    nzOkType: 'primary',
    nzOnOk: () => {
      // 👉 show success screen
      this.successScreen = true;
      this.successData = {
        heading: 'Nota Kredit telah dijana dan dihantar kepada pelulus !',
        text: 'Nota kredit telah dihantar kepada pelulus untuk semakan',
        buttonText: 'Papan Pemuka'
      };
    },
    nzCancelText: 'Tidak',
    nzOnCancel: () => {
      console.log('Hantar dibatalkan');
    }
  });
}

goToDashboard() {
  this.router.navigate(['/dashboard']);
}


confirmDelete(): void {
  this.modal.confirm({
    nzTitle: 'Adakah anda pasti?',
    nzContent: 'Adakah anda pasti ingin hapus nota kredit ini ?',
    nzOkText: 'Ya',
    nzOkType: 'primary',
    nzOnOk: () => {
      // 👉 show success screen
      this.successScreen = true;
      this.successData = {
        heading: 'Nota Kredit berjaya dihapus!',
        text: 'Nota kredit telah dihapus dalam sistem',
        buttonText: 'Papan Pemuka'
      };
    },
    nzCancelText: 'Tidak',
    nzOnCancel: () => {
      console.log('Hapus dibatalkan');
    }
  });

}


 confirmsave(): void {
  this.modal.confirm({
    nzTitle: 'Adakah anda pasti?',
    nzContent: 'Adakah anda pasti ingin simpan nota kredit ini ?',
    nzOkText: 'Ya',
    nzOkType: 'primary',
    nzOnOk: () => {
      // 👉 show success screen
      this.successScreen = true;
      this.successData = {
        heading: 'Nota Kredit berjaya disimpan !',
        text: 'Nota kredit telah disimpan dalam sistem',
        buttonText: 'Papan Pemuka'
      };
    },
    nzCancelText: 'Tidak',
    nzOnCancel: () => {
      console.log('Simpan dibatalkan');
    }
  });
}

}
