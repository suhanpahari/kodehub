import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProblemComponent } from './pages/main/problem/problem.component';
import { ProblemsComponent } from './pages/main/problems/problems.component';
import { MainComponent } from './pages/main/main.component';
import { LandingComponent } from './pages/landing/landing.component';
import { AdminLoginComponent } from './pages/admin-login/admin-login.component';
import { StudentLoginComponent } from './pages/student-login/student-login.component';
import { StudentAuthGuard } from './guards/student-auth.guard';

const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'student-login', component: StudentLoginComponent },
  {
    path: 'problems',
    component: MainComponent,
    canActivate: [StudentAuthGuard],

    children: [
      {
        path: '',
        component: ProblemsComponent,
        children: [{ path: ':qid', component: ProblemComponent }],
      },
    ],
  },

  {
    path: '**',
    redirectTo: '',
    //canActivate: [AuthGuard]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
