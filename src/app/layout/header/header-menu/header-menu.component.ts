// header-menu.component.ts
import { Component, OnInit } from '@angular/core';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzIconModule, NzIconService } from 'ng-zorro-antd/icon';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../services/notificationsApi/notification.service';
import { AuthenticationService } from '../../../services/authentication/authentication.service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-header-menu',
  standalone: true,
  imports: [
    NzBadgeModule,
    NzIconModule,
    NzAvatarModule,
    NzDropDownModule,
    NzToolTipModule,
    CommonModule
  ],
  templateUrl: './header-menu.component.html',
  styleUrl: './header-menu.component.scss',
})
export class HeaderMenuComponent implements OnInit {
  userName?: string;
  userEmail?: string;
  companyName?: string;
  count: number = 0;
  notificationList: any[] = []
  isDropdownOpen = false;
  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };

  private notificationInterval: any;


  bellIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M11.9619 17.986H18.7719C19.0371 18.0008 19.3017 17.9475 19.5404 17.8311C19.7791 17.7147 19.9841 17.5391 20.1357 17.321C20.2873 17.1029 20.3805 16.8496 20.4065 16.5853C20.4324 16.321 20.3902 16.0544 20.2839 15.811C19.9239 14.723 18.4889 13.418 18.4889 12.134C18.4889 9.28397 18.4889 8.53397 17.0849 6.85797C16.6305 6.31851 16.0672 5.88127 15.4319 5.57497L14.6489 5.19497C14.5175 5.11567 14.4042 5.00976 14.3162 4.88403C14.2282 4.75831 14.1674 4.61557 14.1379 4.46497C14.0596 3.95738 13.7912 3.49856 13.3871 3.18156C12.983 2.86457 12.4735 2.71313 11.9619 2.75797C11.4595 2.72781 10.9639 2.88599 10.5719 3.20163C10.1799 3.51728 9.9196 3.96772 9.84189 4.46497C9.80664 4.62076 9.73758 4.7669 9.6396 4.89305C9.54162 5.0192 9.41711 5.12227 9.27489 5.19497L8.49189 5.57497C7.85692 5.88139 7.29394 6.31862 6.83989 6.85797C5.43689 8.53397 5.43689 9.28397 5.43689 12.134C5.43689 13.418 4.06689 14.592 3.70689 15.745C3.48989 16.442 3.36989 17.986 5.18689 17.986H11.9619Z" stroke="#285689" fill="#FFFFFF" stroke-width="2.1875" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M15.225 17.9861C15.2335 18.4169 15.155 18.8451 14.994 19.2448C14.8331 19.6446 14.5931 20.0077 14.2883 20.3125C13.9836 20.6172 13.6205 20.8572 13.2207 21.0182C12.821 21.1791 12.3928 21.2577 11.962 21.2491C11.531 21.2582 11.1026 21.1801 10.7027 21.0193C10.3027 20.8585 9.93942 20.6185 9.63467 20.3137C9.32991 20.0088 9.08999 19.6454 8.92935 19.2454C8.76872 18.8454 8.69069 18.417 8.69996 17.9861" stroke="#285689" fill="#FFFFFF" stroke-width="2.1875" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`; // Add your SVG code here

  constructor(
    private iconService: NzIconService,
    private notifications: NotificationService,
    private authService: AuthenticationService,
    private router: Router
  ) {
    this.iconService.addIconLiteral('custom:bellIcon', this.bellIcon);
  }

  ngOnInit() {
    this.userName = localStorage.getItem('user_name') ?? ''
    this.userEmail = localStorage.getItem('user_email') ?? ''
    this.companyName = localStorage.getItem('company_name') ?? ''

    this.getNotifications();

    this.notificationInterval = setInterval(() => {
      this.getNotifications();
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.notificationInterval) {
      clearInterval(this.notificationInterval);
    }
  }

  onNotificationClick() {
    // Handle notification click event
    console.log('Notification clicked');
  }

  onDropdownOpenChange(open: any): void {
    console.log('Dropdown open state changed:', open);
    this.isDropdownOpen = open;
  }

  logout(event: Event): void {
    event.preventDefault();
    this.authService.logout().subscribe({
      next: () => {
        // Logout successful, navigation handled in service
      },
      error: (err) => {
        console.error('Logout failed:', err);
        // Even if logout fails, clear local data and redirect
        localStorage.clear();
        this.router.navigate(['/login']);
      }
    });
  }

  getNotifications() {
    this.notificationList = []

    this.filterData.sortBy = 'created_at'
    this.filterData.sortDir = 'desc'
    this.filterData.filters = {
      "receiver_user_id": localStorage.getItem('userId')
    }

    console.log('inside')

    this.notifications.getNotifications(this.filterData).subscribe({
      next: (response) => {
        this.getNotificationCount(response.data);

        this.notificationList = response.data.map((data: any) => ({
          id: data.id,
          message: data.message,
          url: this.getNotificationURL(data.type, data.sender_user_id),
          status: data.status
        }));

        // this.getNotificationCount(response.data);

      },
      error: (error) => {
        console.error('Error fetching notifications:', error);
      }
    });
  }

  activateNotification(id: any, url: any): void {
    this.notifications.readNotification(id).subscribe({
      next: () => {
        // Successfully updated, now navigate
        this.router.navigateByUrl(url);
        this.getNotifications()
      },
      error: (err) => {
        console.error('Failed to mark notification as read:', err);
        // Optional: fallback navigation or show error
        this.router.navigateByUrl(url); // still navigate even if marking as read failed
      }
    });
  }


  getNotificationURL(type: string, id?: string | number): string {
    let url = '';

    switch (type) {
      case 'new_user_registration':
        url = id ? `/dashboard/user_management/users/${id}` : 'user_management/users';
        break;
      default:
        url = ''; // Or throw an error for invalid types
      // Optionally: throw new Error(`Unsupported notification type: ${type}`);
    }

    return url;
  }

  getNotificationCount(data: any): number {
    this.count = 0

    data.forEach((notification: any) => {
      if (notification.status === 'unread') {
        this.count++;
      }
    });

    console.log('Unread notifications count:', this.count);

    return this.count
  }
}
