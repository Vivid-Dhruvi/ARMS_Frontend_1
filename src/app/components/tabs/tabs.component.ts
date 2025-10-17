import { Component, Input, OnInit, Type, inject } from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';

export interface TabItem {
  label: string;
  icon?: string;
  closable?: boolean;
  body: string | Type<any>;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule, NzTabsModule, NzIconModule, NgComponentOutlet, NzToolTipModule],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss'
})

export class TabsComponent implements OnInit{
  @Input() tabData: TabItem[] = [];
  @Input() addable = false;

  ngOnInit(): void {
      console.log("TabsComponent", this.tabData)
  }

  onAddTab() {
    // Placeholder - you can emit an event or append a new tab here
    console.log('Add tab clicked');
  }

  onCloseTab(index: number): void {
    this.tabData.splice(index, 1);
  }

  isComponent(body: string | Type<any>): body is Type<any> {
    return typeof body !== 'string';
  }

  getComponent(body: string | Type<any>): Type<any> | null {
    return this.isComponent(body) ? body : null;
  }
}
