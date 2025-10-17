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

import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
// import { CiptaNotaKreditComponent } from './cipta-nota-kredit/cipta-nota-kredit.component';
// import { CiptaNotaKreditComponent } from './cipta-nota-kredit/cipta-nota-kredit.component';
@Component({
  selector: 'app-cipta-nota-kredit',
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
    NzDescriptionsModule
  ],
  templateUrl: './cipta-nota-kredit.component.html',
  styleUrls: ['./cipta-nota-kredit.component.scss']
})
export class CiptaNotaKreditComponent implements OnInit {
constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    // private users: UsersApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private noteCreditDebitApi: NoteCreditDebitApiService
  ) {}


  goToCiptaNotaKredit(row: any) {
  this.router.navigate(['/dashboard/advertisement_revenue/cipta-nota-kredit', row.No]);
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
    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'No.Kontrak', key: 'Nokontrak', sortable: true, filterable: false },
    {
      title: 'Zon',
      key: 'zon',
      sortable: true,
      filterable: false,
    },
  { title: 'saat', key: 'saat',},
  { title: 'Amaun', key: 'amaun', sortable: true, filterable: false },
  ];

  listData: any = [];
  listData1: any = [];
  listData2: any = [];


  // rowActions = [
  //   {
  //     label: 'Cipta Nota Kredit',
  //     icon: 'plus',
  //     callback: (row: any) => this.showInvoiceDetails(row),
  //   },
  // ];

  showInvoiceDetails(row: any) {
    // Use a unique field from your row, e.g., NoInvois
    this.userId = row.NoInvois;

    // Populate formData with details for display
   this.formData = {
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



  // showFilterModal = false;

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
    chipsColor: {
      Status: {
        Baharu: '#477DBB',
      },
    },
    chipsBackground: {
      Status: {
        Baharu: '#D6E1EF', // background color
      },
    },
    total: 0,
  };

  tableProperties1: TableProperties = {
    showPagination: true,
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

  // ✅ Set User
  setUserId(id: any, navigate = true) {
    this.userId = id;
    if (navigate) {
      this.router.navigate(['/dashboard/note-credit-debit', id]);
    }
  }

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
    // Load dummy data from service
    const dummyData = this.noteCreditDebitApi.getPackageListDummy();
    this.listData = dummyData.content;
    this.tableProperties.total = dummyData.totalRecords;

    const dummyData1=this.noteCreditDebitApi.getCiptaListDummy();
    this.listData1 = dummyData1.content;
    this.tableProperties1.total = dummyData1.totalRecords;


    const dummy=this.noteCreditDebitApi.getCiptaNotekreditLIst();
    this.listData2 = dummy.content;
    this.tableProperties.total = dummy.totalRecords;

    if (this.listData.length > 0) {
  this.showInvoiceDetails(this.listData[0]); // first row oda details

  if(this.listData1.length > 0){
    this.showInvoice(this.listData1[0]);
  }
}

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

  // applyFilters() {
  // this.showFilterModal = false;
  // // 🔹 Here you can call API or filter your tableData using this.filterData
  // console.log('Applied filters:', this.filterData);
  // }

  onSubmit(type: number) {
    if (type === 5) {
      this.modal.confirm({
        nzTitle: 'Sahkan Kelulusan',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin meluluskan permohonan ini?',
        nzOnOk: () => {
          console.log('Diluluskan');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '6' }
          });
        }
      });
    } else if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Tolak Permohonan?',
        nzContent: `
        Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.
        <textarea nz-input id="rejectionReason"
          placeholder="Masukkan sebab tolakan (jika ada)"
          rows="4" style="width: 100%; margin-top: 10px;"></textarea>
      `,
        nzOnOk: () => {
          const textarea = document.getElementById('rejectionReason') as HTMLTextAreaElement;
          const rejectionReason = textarea?.value || '';
          console.log('Ditolak, Sebab:', rejectionReason);

          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '5', rejectionReason }
          });
        }
      });
    }
  }
}


