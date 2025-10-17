import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule, NzIconService } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NavService } from '../../services/nav/nav.service';
import { RouterModule, Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [
    CommonModule,
    NzMenuModule,
    RouterModule,
    NzIconModule,
    NzToolTipModule,
  ],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent implements OnInit {
  navs: any[] = [];
  openMap: { [key: string]: boolean } = {};

  constructor(
    private navService: NavService,
    private iconService: NzIconService,
    private router: Router
  ) {}

  ngOnInit() {
    this.navs = this.navService.getNavs();

    // Register custom icons
    const icons = this.navService.getIcons();
    Object.keys(icons).forEach(iconName => {
      this.iconService.addIconLiteral(`custom:${iconName}`, icons[iconName]);
    });

    // Initialize openMap and set initial submenu state based on route
    this.initializeOpenMap();
    this.setOpenSubmenuBasedOnRoute();

    // Subscribe to route changes to update open submenu
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.setOpenSubmenuBasedOnRoute();
      }
    });
  }

  // Initialize openMap with all submenu keys set to false
  private initializeOpenMap() {
    this.openMap = {};
    this.navs.forEach(nav => {
      if (nav.children) {
        this.openMap[nav.route] = false;
        nav.children.forEach((child: any) => {
          if (child.children) {
            this.openMap[`${nav.route}/${child.route}`] = false;
            child.children.forEach((subchild: any) => {
              if (subchild.children) {
                this.openMap[`${nav.route}/${child.route}/${subchild.route}`] = false;
              }
            });
          }
        });
      }
    });
  }

  // Set the open state of submenus based on the current route
  private setOpenSubmenuBasedOnRoute() {
    const currentUrl = this.router.url;

    // Reset all submenus to closed
    Object.keys(this.openMap).forEach(key => {
      this.openMap[key] = false;
    });

    // Find the matching submenu
    this.navs.forEach(nav => {
      if (nav.children) {
        const navRoute = `/dashboard/${nav.route}`;
        if (currentUrl.startsWith(navRoute)) {
          this.openMap[nav.route] = true;
        }
        nav.children.forEach((child: any) => {
          if (child.children) {
            const childRoute = `${navRoute}/${child.route}`;
            if (currentUrl.startsWith(childRoute)) {
              this.openMap[`${nav.route}/${child.route}`] = true;
            }
            child.children.forEach((subchild: any) => {
              if (subchild.children) {
                const subchildRoute = `${childRoute}/${subchild.route}`;
                if (currentUrl.startsWith(subchildRoute)) {
                  this.openMap[`${nav.route}/${child.route}/${subchild.route}`] = true;
                }
              }
            });
          }
        });
      }
    });
  }

  // Handle submenu open/close, ensuring only one submenu is open at each level
  openHandler(key: string): void {
    Object.keys(this.openMap).forEach(k => {
      // Only close other submenus at the same or higher level
      if (k !== key && k.split('/').length === key.split('/').length) {
        this.openMap[k] = false;
      }
    });
  }
}
