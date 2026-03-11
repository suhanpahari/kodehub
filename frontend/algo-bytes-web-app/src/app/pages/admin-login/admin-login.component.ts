import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss'],
})
export class AdminLoginComponent {
  adminId = '';
  password = '';
  showComingSoon = false;

  login(): void {
    this.showComingSoon = true;
  }
}
