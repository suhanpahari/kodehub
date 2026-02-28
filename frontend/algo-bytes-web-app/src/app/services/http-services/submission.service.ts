import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import {
  ExecutePayload,
  UserQuestionSubmissionsPayload,
} from '../../interfaces/payload.interface';
import { LocalSubmissionStoreService } from '../local-submission-store.service';

@Injectable({
  providedIn: 'root',
})
export class SubmissionService {
  constructor(
    private http: HttpClient,
    private store: LocalSubmissionStoreService
  ) {}

  execute(payload: ExecutePayload): Observable<any> {
    return of(null);
  }

  getSubmission(sid: string): Observable<any> {
    const entry = this.store.getSubmission(sid);
    return of(entry ? { code: entry.code } : { code: '' });
  }

  getUserQuestionSubmissions(
    payload: UserQuestionSubmissionsPayload
  ): Observable<any> {
    const submissions = this.store.getUserQuestionSubmissions(
      payload.uid,
      payload.qid
    );
    return of(submissions);
  }
}
