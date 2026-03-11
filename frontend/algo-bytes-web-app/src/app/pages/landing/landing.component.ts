import { Component } from '@angular/core';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent {
  loginMenuOpen = false;

  toggleLoginMenu(): void {
    this.loginMenuOpen = !this.loginMenuOpen;
  }

  closeLoginMenu(): void {
    this.loginMenuOpen = false;
  }
}
