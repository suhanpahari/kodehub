import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { ProgrammingLanguage } from '../interfaces/question.interface';
import { LocalSubmissionStoreService } from './local-submission-store.service';

declare var loadPyodide: any;

@Injectable({ providedIn: 'root' })
export class BrowserExecutionService {
  private pyodide: any = null;
  private loadPromise: Promise<any> | null = null;

  constructor(private store: LocalSubmissionStoreService) {}

  private async getPyodide(): Promise<any> {
    if (this.pyodide) return this.pyodide;
    if (!this.loadPromise) {
      this.loadPromise = (window as any).loadPyodide();
    }
    this.pyodide = await this.loadPromise;
    return this.pyodide;
  }

  execute(
    code: string,
    testcases: { tid: string; input: any[]; expected: any }[],
    submit: boolean,
    uid = 'guest',
    qid = '',
    language: ProgrammingLanguage = ProgrammingLanguage.PYTHON3
  ): Observable<any> {
    return from(this.run(code, testcases, submit, uid, qid, language));
  }

  private async run(
    code: string,
    testcases: { tid: string; input: any[]; expected: any }[],
    submit: boolean,
    uid: string,
    qid: string,
    language: ProgrammingLanguage
  ): Promise<any> {
    let pyodide: any;
    try {
      pyodide = await this.getPyodide();
    } catch (e: any) {
      return {
        finalStatus: false,
        passedCases: 0,
        totalCases: testcases.length,
        results: [],
        runtime: 0,
        error: true,
        errorText: 'Failed to load Python runtime: ' + (e?.message ?? e),
        isSubmit: submit,
      };
    }

    const results: any[] = [];
    let passedCases = 0;
    const totalStart = Date.now();

    for (const tc of testcases) {
      const tcStart = Date.now();
      let status = 'error';
      let output: any = null;
      let stdout = '';
      let stderr = '';

      try {
        // Redirect stdout
        pyodide.runPython(
          'import sys, io\n_kh_buf = io.StringIO()\nsys.stdout = _kh_buf'
        );

        // Build args string from JSON so Python receives proper literals
        const args = tc.input
          .map((v: any) => JSON.stringify(v))
          .join(', ');

        pyodide.runPython(`${code}\n_kh_result = solve(${args})`);

        let raw = pyodide.globals.get('_kh_result');
        stdout = pyodide.runPython('_kh_buf.getvalue()');

        // Convert Pyodide proxy objects (lists, dicts) to plain JS
        if (raw !== null && raw !== undefined && typeof raw.toJs === 'function') {
          raw = raw.toJs({ dict_converter: Object.fromEntries });
        }
        output = raw;

        const isCorrect =
          JSON.stringify(output) === JSON.stringify(tc.expected);
        status = isCorrect ? 'passed' : 'failed';
        if (isCorrect) passedCases++;
      } catch (e: any) {
        status = 'error';
        stderr = e?.message ?? String(e);
        output = null;
      } finally {
        try {
          pyodide.runPython('sys.stdout = sys.__stdout__');
        } catch (_) {}
      }

      results.push({
        tid: tc.tid,
        status,
        output,
        expected: tc.expected,
        executionTime: Date.now() - tcStart,
        stdout,
        stderr,
        input: tc.input,
      });
    }

    const runtime = Date.now() - totalStart;
    const finalStatus = passedCases === testcases.length && testcases.length > 0;

    if (submit) {
      this.store.addSubmission(uid, qid, code, language, finalStatus, runtime);
    }

    return {
      finalStatus,
      passedCases,
      totalCases: testcases.length,
      results,
      runtime,
      error: false,
      errorText: '',
      isSubmit: submit,
    };
  }
}
