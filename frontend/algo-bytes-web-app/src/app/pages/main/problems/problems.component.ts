import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookmarkPayload } from 'src/app/interfaces/payload.interface';
import { ApplicationState } from 'src/app/interfaces/problem-loading-state.interface';
import {
  difficultyLevelProperties,
  QuestionTable,
  userQuestionStatusPropeties,
} from 'src/app/interfaces/question.interface';
import { DataService } from 'src/app/services/data.service';
import { BookmarkService } from 'src/app/services/http-services/bookmark.service';

@Component({
  selector: 'app-problems',
  templateUrl: './problems.component.html',
  styleUrls: ['./problems.component.scss'],
})
export class ProblemsComponent {
  loadingArray = new Array(5);
  difficultyLevelProperties: any = difficultyLevelProperties;
  userQuestionStatusPropeties: any = userQuestionStatusPropeties;
  applicationState = ApplicationState;
  selectedDay = 1;
  todayAnchorDay = 1;
  private hasInitializedDay = false;

  constructor(
    public dataService: DataService,
    private bookmarkService: BookmarkService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    this.dataService.applicationStateEvent.subscribe(
      (applicationState: ApplicationState) => {
        if (applicationState === ApplicationState.COMPLETE) {
          this.dataService.updateCurrQuestion();
          this.ensureSelectedDay();
        }
      }
    );
  }

  get dayNumbers(): number[] {
    const daySet = new Set<number>(
      this.dataService.filteredQuestions.map((question) => question.dayNumber)
    );
    return [...daySet].sort((a, b) => a - b);
  }

  get previousDay(): number | null {
    const index = this.dayNumbers.indexOf(this.selectedDay);
    return index > 0 ? this.dayNumbers[index - 1] : null;
  }

  get nextDay(): number | null {
    const index = this.dayNumbers.indexOf(this.selectedDay);
    return index >= 0 && index < this.dayNumbers.length - 1
      ? this.dayNumbers[index + 1]
      : null;
  }

  get dayQuestions(): QuestionTable[] {
    return this.dataService.filteredQuestions.filter(
      (question) => question.dayNumber === this.selectedDay
    );
  }

  getRoadmapDate(day: number): Date {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + (day - this.todayAnchorDay));
    return date;
  }

  selectDay(day: number): void {
    this.selectedDay = day;
  }

  moveLeft(): void {
    if (this.previousDay !== null) {
      this.selectedDay = this.previousDay;
    }
  }

  moveRight(): void {
    if (this.nextDay !== null) {
      this.selectedDay = this.nextDay;
    }
  }

  onBookmark(question: QuestionTable) {
    question.bookmark = !question.bookmark;
    const payload: BookmarkPayload = {
      uid: this.dataService.user.uid,
      qid: question.qid,
      bookmark: question.bookmark,
    };
    this.bookmarkService.updateBookmark(payload).subscribe({
      next: () => {},
      error: () => {},
      complete: () => {},
    });
  }

  reloadPage() {
    window.location.reload();
  }

  onPickAny() {
    if (this.dayQuestions.length) {
      const randomQuestionIndex = Math.floor(
        Math.random() * this.dayQuestions.length
      );
      this.router.navigate([this.dayQuestions[randomQuestionIndex].qid], {
        relativeTo: this.activatedRoute,
      });
    }
  }

  private ensureSelectedDay(): void {
    if (!this.dayNumbers.length) {
      this.selectedDay = 1;
      this.todayAnchorDay = 1;
      return;
    }

    if (!this.hasInitializedDay) {
      const middleIndex = Math.floor(this.dayNumbers.length / 2);
      this.todayAnchorDay = this.dayNumbers[middleIndex];
      this.selectedDay = this.todayAnchorDay;
      this.hasInitializedDay = true;
      return;
    }

    if (!this.dayNumbers.includes(this.selectedDay)) {
      this.selectedDay = this.todayAnchorDay;
    }
  }
}
