import { Component } from '@angular/core';

import { AuthService } from './core/auth/auth.service';

interface NavItem {
  path: string;
  label: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  readonly nav: NavItem[] = [
    { path: '/map', label: 'Bản đồ' },
    { path: '/moderation', label: 'Kiểm duyệt' },
    { path: '/appeal', label: 'Appeal' },
    { path: '/admin', label: 'Dashboard' },
  ];

  constructor(readonly auth: AuthService) {}
}
