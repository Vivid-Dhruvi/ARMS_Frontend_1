import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzInputModule } from 'ng-zorro-antd/input';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { CommonModule } from '@angular/common';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';

export interface TableHeader {
  key: string;
  title: string;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: { text: string; value: string }[];
  width?: string;
  textAlign?: 'center' | 'left' | 'right' | null;
  chips?: boolean;
  link?: boolean;
  linkKey?: string;
  checkbox?: boolean;
  html?: boolean; // Support HTML content
  // New properties for grouping
  group?: string; // Group name this header belongs to
}

export interface TableHeaderGroup {
  title: string;
  columns: TableHeader[];
  colspan: number;
}

interface FilterData {
  [key: string]: any;
}

export interface TableProperties {
  showPagination?: boolean;
  pageIndex?: number;
  pageSize?: number;
  total: number;
  bordered?: boolean;
  size?: 'small' | 'middle' | 'large';
  searchable?: boolean,
  customButtons?: {
    label: string;
    type: 'primary' | 'default';
    action: () => void;
  }[];
  chipsColor?: {
    [column: string]: { [value: string]: string };
  };
  chipsBackground?: {
    [column: string]: { [value: string]: string };
  };
}

interface RowAction {
  label: string;
  icon?: string;
  callback: (row: any) => void;
}

interface SortData {
  key: string;
  value: 'asc' | 'desc' | null;
}

@Component({
  selector: 'app-list-table',
  templateUrl: './list-table.component.html',
  styleUrl: './list-table.component.scss',
  standalone: true,
  imports: [
    NzTableModule,
    NzAutocompleteModule,
    NzInputModule,
    NzRadioModule,
    NzCheckboxModule,
    FormsModule,
    NzButtonModule,
    NzIconModule,
    NzFormModule,
    NzSelectModule,
    NzTagModule,
    NzDropDownModule,
    NzToolTipModule,
    CommonModule,
  ],
})
export class ListTableComponent implements OnInit, OnChanges {
  @Input() tableData: any[] = [];
  @Input() tableHeaders: TableHeader[] = [];
  @Input() filterData: FilterData = {};
  @Input() tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    searchable: true,
    total: 0,
    bordered: false,
    size: 'small',
  };
  @Input() loadingState: boolean = false;
  @Input() rowActions?: RowAction[] = [];
  @Input() defaultSort?: SortData;
  @Input() listGroup?: string[];
  @Input() applicationFormData: any;

  @Output() queryParamsChange = new EventEmitter<NzTableQueryParams>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() linkRowClick = new EventEmitter<any>();

  pageSizeOptions: number[] = [10, 20, 50, 100];
  currentFilter: { [key: string]: any[] } = {};
  currentSortData: SortData | null = null;
  searchValue: string = '';

  // New property for processed headers
  processedHeaders: {
    groupHeaders: TableHeaderGroup[];
    hasGroups: boolean;
    regularHeaders: TableHeader[];
  } = {
      groupHeaders: [],
      hasGroups: false,
      regularHeaders: []
    };

  ngOnInit(): void {
    if (this.defaultSort) {
      this.currentSortData = { ...this.defaultSort };
    }
    this.processHeaders();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableHeaders']) {
      this.processHeaders();
    }
  }

  processHeaders(): void {
    const groups = new Map<string, TableHeader[]>();
    const ungroupedHeaders: TableHeader[] = [];

    this.tableHeaders.forEach(header => {
      if (header.group) {
        if (!groups.has(header.group)) {
          groups.set(header.group, []);
        }
        groups.get(header.group)!.push(header);
      } else {
        ungroupedHeaders.push(header);
      }
    });

    const groupHeaders: TableHeaderGroup[] = [];

    // Only process the headers in the order they appear
    let currentIndex = 0;
    this.tableHeaders.forEach(header => {
      if (header.group) {
        // Check if this is the first header of this group
        const groupHeaders_existing = groupHeaders.find(g => g.title === header.group);
        if (!groupHeaders_existing) {
          const groupColumns = groups.get(header.group)!;
          groupHeaders.push({
            title: header.group,
            columns: groupColumns,
            colspan: groupColumns.length
          });
        }
      } else {
        // For ungrouped headers, create empty placeholder to maintain alignment
        groupHeaders.push({
          title: '', // Empty title for ungrouped headers
          columns: [header],
          colspan: 1
        });
      }
    });

    this.processedHeaders = {
      groupHeaders,
      hasGroups: groups.size > 0,
      regularHeaders: this.tableHeaders
    };
  }

  onQueryParamsChange(params: NzTableQueryParams): void {
    this.tableProperties.pageIndex = params.pageIndex;
    this.tableProperties.pageSize = params.pageSize;
    const sort = params.sort.find((item) => item.value !== null);
    this.currentSortData = sort
      ? { key: sort.key, value: sort.value as 'asc' | 'desc' }
      : null;

    // Only include filters with non-empty values
    const filters: { key: string; value: any[] }[] = [];
    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters.push({ key: item.key, value: item.value });
      }
    });

    this.queryParamsChange.emit({
      ...params,
      filter: filters,
    });
  }

  onSearchChange(): void {
    this.tableProperties.pageIndex = 1; // Reset to first page on search
    this.searchChange.emit(this.searchValue);
  }

  executeAction(row: any, action: RowAction): void {
    action.callback(row);
  }

  getChipsBackground(headerKey: string, value: string): string | undefined {
    return this.tableProperties.chipsBackground?.[headerKey]?.[value];
  }

  getChipsColor(headerKey: string, value: string): string | undefined {
    return this.tableProperties.chipsColor?.[headerKey]?.[value];
  }

onLinkClick(link: string, value: any) {
  console.log(`Link clicked for ${link}:`, value);
  const data = { link, value };
  this.linkRowClick.emit(data);
}

}
