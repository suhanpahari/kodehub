import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApplicationPayload } from '../../interfaces/payload.interface';

@Injectable({
  providedIn: 'root',
})
export class ApplicationService {
  constructor(private http: HttpClient) {}

  getApplicationData(payload: ApplicationPayload): Observable<any> {
    return this.http.get('assets/mock-data.json');
  }

  getQuestion(qid: string): Observable<any> {
    return this.http.get(`assets/questions/${qid}.json`);
  }
}
