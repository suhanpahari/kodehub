import { Component } from '@angular/core';
import { DataService } from 'src/app/services/data.service';
import { LocalSubmissionStoreService } from 'src/app/services/local-submission-store.service';

interface HeatmapCell {
  date: Date;
  count: number;
}

@Component({
  selector: 'app-heatmap',
  templateUrl: './heatmap.component.html',
  styleUrls: ['./heatmap.component.scss'],
})
export class HeatmapComponent {
  heatmapGrid: HeatmapCell[][] = [];
  readonly weekCount = 18;
  readonly daysPerWeek = 7;

  constructor(
    private submissionStore: LocalSubmissionStoreService,
    private dataService: DataService
  ) {
    this.buildHeatmap();
    this.submissionStore.submissionUpdateEvent.subscribe(() => this.buildHeatmap());
    this.dataService.applicationStateEvent.subscribe(() => this.buildHeatmap());
  }

  getHeatLevelClass(count: number): string {
    if (count === 0) return 'lvl-0';
    if (count <= 2) return 'lvl-1';
    if (count <= 4) return 'lvl-2';
    if (count <= 7) return 'lvl-3';
    return 'lvl-4';
  }

  private buildHeatmap(): void {
    const uid = this.dataService.user.uid;
    const submissions = uid ? this.submissionStore.getUserSubmissions(uid) : [];

    const submissionCountByDate: Record<string, number> = {};
    submissions.forEach((submission) => {
      const key = this.toDateKey(new Date(submission.time));
      submissionCountByDate[key] = (submissionCountByDate[key] ?? 0) + 1;
    });

    const today = new Date();
    this.heatmapGrid = [];

    for (let week = this.weekCount - 1; week >= 0; week--) {
      const currentWeek: HeatmapCell[] = [];
      for (let day = 0; day < this.daysPerWeek; day++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (week * this.daysPerWeek + (this.daysPerWeek - 1 - day)));
        const key = this.toDateKey(date);
        currentWeek.push({
          date,
          count: submissionCountByDate[key] ?? 0,
        });
      }
      this.heatmapGrid.push(currentWeek);
    }
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
