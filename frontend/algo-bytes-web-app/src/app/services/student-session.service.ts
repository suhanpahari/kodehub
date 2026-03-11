import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class StudentSessionService {
  loginStudent(name: string, cohortId: string): void {
    localStorage.setItem('uid', cohortId);
    localStorage.setItem('username', name);
    localStorage.setItem('email', '');
  }

  isStudentLoggedIn(): boolean {
    return !!localStorage.getItem('uid') && !!localStorage.getItem('username');
  }

  logout(): void {
    localStorage.removeItem('uid');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
  }
}
