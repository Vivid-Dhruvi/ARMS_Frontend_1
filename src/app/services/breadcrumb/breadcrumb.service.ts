import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

export interface Breadcrumb {
  label: string;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class BreadcrumbService {
  constructor(private router: Router) {}

  getBreadcrumbs(route: ActivatedRouteSnapshot): Breadcrumb[] {
    const breadcrumbs: Breadcrumb[] = [];
    let currentRoute = route;
    let url = '';

    while (currentRoute) {
      const path = currentRoute.routeConfig?.path || '';
      if (path) {
        url += `/${path}`;
        const label = currentRoute.data['breadcrumb'];
        if (label) {
          breadcrumbs.push({
            label,
            url
          });
        }
      }
      currentRoute = currentRoute.firstChild!;
    }

    return breadcrumbs;
  }
}
