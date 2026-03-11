import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { ProgrammingLanguage } from '../interfaces/question.interface';

interface StoredSubmission {
  sid: string;
  qid: string;
  uid: string;
  code: string;
  language: ProgrammingLanguage;
  status: boolean;
  runtime: number;
  time: string;
}

const STORE_KEY = 'kh_submissions';

@Injectable({ providedIn: 'root' })
export class LocalSubmissionStoreService {
  submissionUpdateEvent = new Subject<void>();

  private all(): StoredSubmission[] {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private save(submissions: StoredSubmission[]) {
    localStorage.setItem(STORE_KEY, JSON.stringify(submissions));
  }

  addSubmission(
    uid: string,
    qid: string,
    code: string,
    language: ProgrammingLanguage,
    status: boolean,
    runtime: number
  ): string {
    const sid = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const entry: StoredSubmission = {
      sid, uid, qid, code, language, status, runtime,
      time: new Date().toISOString(),
    };
    this.save([...this.all(), entry]);
    this.submissionUpdateEvent.next();
    return sid;
  }

  getUserSubmissions(uid: string) {
    return this.all().filter(s => s.uid === uid);
  }

  getUserQuestionSubmissions(uid: string, qid: string) {
    return this.all().filter(s => s.uid === uid && s.qid === qid);
  }

  getSubmission(sid: string) {
    return this.all().find(s => s.sid === sid) ?? null;
  }
}
