import { Component, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { DataService } from 'src/app/services/data.service';
import { BaseChartDirective } from 'ng2-charts';
import { LocalSubmissionStoreService } from 'src/app/services/local-submission-store.service';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.scss'],
})
export class StatsComponent {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  metrics = {
    totalSubmissions: 0,
    problemsSolved: 0,
    currentStreak: 0,
    activeDays: 0,
  };

  public doughnutChartLabels: string[] = [
    'Easy Solved',
    'Medium Solved',
    'Hard Solved',
    'Unsolved',
  ];
  public doughnutChartData: ChartData<'doughnut'> = {
    labels: this.doughnutChartLabels,
    datasets: [
      {
        data: this.dataService.statsChartData,
        backgroundColor: ['#22a467', '#f89f2d', '#f53738', '#4a4a4a'],
        borderWidth: 0,
      },
    ],
  };
  public doughnutChartType: ChartConfiguration<'doughnut'>['type'] = 'doughnut';
  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    cutout: '85%',
  };

  constructor(
    public dataService: DataService,
    private submissionStore: LocalSubmissionStoreService
  ) {
    this.dataService.statsUpdateEvent.subscribe((status: boolean) => {
      this.doughnutChartData.datasets[0].data = this.dataService.statsChartData;
      this.chart?.chart?.update();
      this.recalculateMetrics();
    });
    this.submissionStore.submissionUpdateEvent.subscribe(() =>
      this.recalculateMetrics()
    );
    this.dataService.applicationStateEvent.subscribe(() => this.recalculateMetrics());
    this.recalculateMetrics();
  }

  private recalculateMetrics(): void {
    const uid = this.dataService.user.uid;
    const submissions = uid ? this.submissionStore.getUserSubmissions(uid) : [];
    const uniqueDates = new Set(
      submissions.map((submission) => new Date(submission.time).toDateString())
    );

    this.metrics.totalSubmissions = submissions.length;
    this.metrics.problemsSolved = this.dataService.profileProblemStats.solved ?? 0;
    this.metrics.activeDays = uniqueDates.size;
    this.metrics.currentStreak = this.calculateCurrentStreak(uniqueDates);
  }

  private calculateCurrentStreak(activeDateSet: Set<string>): number {
    let streak = 0;
    const cursor = new Date();

    while (activeDateSet.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }
}
