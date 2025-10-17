import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzInputModule } from 'ng-zorro-antd/input';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFormModule } from 'ng-zorro-antd/form';




export interface DashboardCard {
  type: 'welcome' | 'sentAds' | 'notifications' | 'totalInvoiceAmount' | 'applicatonList' | 'dummy';
  rowSpan: number;
  colSpan: number;
  link?: string;
}

@Component({
  selector: 'app-dashboard-card',
  standalone: true,
  imports: [CommonModule, RouterLink, NzTableModule, NzAutocompleteModule, NzInputModule, FormsModule, NzButtonModule, NzIconModule, NzFormModule],
  templateUrl: './dashboard-card.component.html',
  styleUrl: './dashboard-card.component.scss'
})

export class DashboardCardComponent {
  @Input() cardsData: DashboardCard = {
    type: 'dummy',
    rowSpan: 1,
    colSpan: 1,
    link: '#'
  };

  inputValue?: string;
  options: string[] = [];

  applicatonList: any[] = [
    {
      title: 'Application 1',
      company: 'Company A',
      status: 'Pending',
      statusId: '1',
      sentDate: '2023-10-01',
    },
    {
      title: 'Application 2',
      company: 'Company B',
      status: 'Approved',
      statusId: '3',
      sentDate: '2023-10-02',
    },
    {
      title: 'Application 3',
      company: 'Company C',
      status: 'Rejected',
      statusId: '4',
      sentDate: '2023-10-03',
    },
    {
      title: 'Application 4',
      company: 'Company D',
      status: 'Pending',
      statusId: '1',
      sentDate: '2023-10-04',
    },
    {
      title: 'Application 5',
      company: 'Company E',
      status: 'Approved',
      statusId: '3',
      sentDate: '2023-10-05',
    },
  ]

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.options = value ? [value, value + value, value + value + value] : [];
  }
}
