import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { StudentSessionService } from '../services/student-session.service';

@Injectable({
  providedIn: 'root',
})
export class StudentAuthGuard implements CanActivate {
  constructor(
    private studentSessionService: StudentSessionService,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    if (this.studentSessionService.isStudentLoggedIn()) {
      return true;
    }

    return this.router.parseUrl('/student-login');
  }
}
