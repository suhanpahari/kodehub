import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from 'src/app/services/data.service';
import { StudentSessionService } from 'src/app/services/student-session.service';

@Component({
  selector: 'app-student-login',
  templateUrl: './student-login.component.html',
  styleUrls: ['./student-login.component.scss'],
})
export class StudentLoginComponent {
  name = '';
  cohortId = '';
  passcode = '';

  constructor(
    private studentSessionService: StudentSessionService,
    private dataService: DataService,
    private router: Router
  ) {}

  login(): void {
    // Intentionally no validation for now.
    const name = this.name.trim() || 'Student';
    const cohortId = this.cohortId.trim() || `cohort-${Date.now()}`;
    this.studentSessionService.loginStudent(name, cohortId);
    this.dataService.user = {
      uid: cohortId,
      username: name,
      email: '',
    };
    this.router.navigateByUrl('/problems');
  }
}
