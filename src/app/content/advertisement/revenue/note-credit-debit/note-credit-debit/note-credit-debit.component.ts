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
import { NoteCreditDebitApiService } from '../../../../../services/note-credit-debit-api/note-credit-debit-api.service';

// components
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../../components/list-table/list-table.component';

import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';

@Component({
  selector: 'app-note-credit-debit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ListTableComponent,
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
    NzDescriptionsModule,
  ],
  templateUrl: './note-credit-debit.component.html',
  styleUrls: ['./note-credit-debit.component.scss'],
})
export class NoteCreditDebitComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private noteCreditDebitApi: NoteCreditDebitApiService
  ) {}

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal = false;

  role: any = 'client';
  userId: any = '';
  usersList: any = [];

  // 🔹 Table Headers1
  tableHeaders: TableHeader[] = [
    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'NoInvois', key: 'NoInvois', sortable: true, filterable: false },
    {
      title: 'Tarikh Invois',
      key: 'TarikhInvois',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Kod Klien / Agensi',
      key: 'KodKlienAgensi',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Nama Klien / Agensi',
      key: 'NamaKlienAgensi',
      sortable: true,
      filterable: false,
    },
    { title: 'Channel', key: 'Channel', sortable: true, filterable: false },
    {
      title: 'Bulan siaran',
      key: 'Bulansiaran',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Jumlah Invois',
      key: 'JumlahInvois',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Status',
      key: 'Status',
      sortable: true,
      filterable: false,
      chips: true,
    },
  ];

  // 🔹 Table Headers2
  tableHeaders1: TableHeader[] = [
    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'Nama Klien', key: 'NoInvois', sortable: true, filterable: false },
    {
      title: 'Tarikh Kontrak',
      key: 'TarikhInvois',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Tempoh Proforma',
      key: 'KodKlienAgensi',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Jumlah Kasar',
      key: 'NamaKlienAgensi',
      sortable: true,
      filterable: false,
    },
    { title: 'Komisen(-)', key: 'Channel', sortable: true, filterable: false },
    { title: 'SST(+)', key: 'Bulansiaran', sortable: true, filterable: false },
    {
      title: 'Jumlah Bersih',
      key: 'JumlahInvois',
      sortable: true,
      filterable: false,
    },
  ];

  listData: any = [];

  rowActions = [
    {
      label: 'Cipta Nota Kredit',
      icon: 'plus',
      callback: (row: any) => this.showInvoiceDetails(row),
    },
  ];

  showInvoiceDetails(row: any) {
    // Use a unique field from your row, e.g., NoInvois
    this.userId = row.NoInvois;

    // Populate formData with details for display
    this.formData = {
      agencycode: row.KodKlienAgensi,
      agencyName: row.NamaKlienAgensi,
      noinvois: row.NoInvois, // or row.MediaType if exists
      TarikhInvois: row.TarikhInvois,
      jennismedia:row.Mediatype,
      saluran:row.Channel,
      bulansiaran:row.Bulansiaran,
      jumlah:row.JumlahInvois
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
        label: '+ Cipta Nota Depitssss',
        type: 'primary',
        action: () => console.log('Add clicked'),
      },
    ],
    chipsColor: {
      status: {
        Active: 'green',
        Inactive: 'red',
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
      this.router.navigate(['/dashboard/note-credit-debit']);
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

}
function ciptanotakredit(id: any, any: any, navigate: any, arg3: boolean) {
  throw new Error('Function not implemented.');


  

}

