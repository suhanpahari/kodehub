import { Component } from '@angular/core';
import { ThemeService } from './services/theme.service';
import { AuthService } from './services/auth.service';
import { DataService } from 'src/app/services/data.service';
import { Router } from '@angular/router';
import { StudentSessionService } from './services/student-session.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'kodehub';

  constructor(
    private themeService: ThemeService,
    private authService: AuthService,
    public dataService: DataService,
    public router: Router,
    private studentSessionService: StudentSessionService
  ) {
    this.authService.getUser();
  }

  changeTheme() {
    this.themeService.toggleTheme();
  }

  get showAppNavbar(): boolean {
    return this.router.url.startsWith('/problems');
  }

  logout(): void {
    this.studentSessionService.logout();
    this.dataService.user = {
      uid: '',
      username: '',
      email: '',
    };
    this.router.navigateByUrl('/');
  }
}
