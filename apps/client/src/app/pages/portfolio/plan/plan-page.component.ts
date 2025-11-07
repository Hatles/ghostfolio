import { NotificationService } from '@ghostfolio/client/core/notification/notification.service';
import { HoldingListComponent } from '@ghostfolio/client/pages/portfolio/plan/holding-list.component';
import { MilestoneListComponent } from '@ghostfolio/client/pages/portfolio/plan/milestone-list.component';
import { PlannedActivityListComponent } from '@ghostfolio/client/pages/portfolio/plan/planned-activity-list.component';

import { AsyncPipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Plan } from '@prisma/client';
import {
  Chart,
  ChartConfiguration,
  ChartDataset,
  ChartType,
  Colors,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  TimeScale,
  Tooltip
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { BaseChartDirective } from 'ng2-charts';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

import { PlanDataService } from '../../../services/data/plan/plan-data.service';
import { CreatePlanDialogComponent } from './create-plan-dialog/create-plan-dialog.component';

@Component({
  selector: 'gf-plan-page',
  templateUrl: './plan-page.component.html',
  imports: [
    MatFormField,
    MatLabel,
    MatSelectModule,
    AsyncPipe,
    MatButton,
    MilestoneListComponent,
    PlannedActivityListComponent,
    HoldingListComponent,
    BaseChartDirective
  ],
  styleUrls: ['./plan-page.component.scss']
})
export class PlanPageComponent implements OnInit {
  plans$: Observable<Plan[]>;
  selectedPlan: Plan;

  chartData: ChartDataset<'line'>[] = [];
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'month'
        },
        title: {
          display: true,
          text: 'Date'
        },
        min: null,
        max: null
      },
      y: {
        title: {
          display: true,
          text: 'value (€)'
        }
      }
    }
  };
  chartLegend = true;
  chartType: ChartType = 'line';

  constructor(
    private dialog: MatDialog,
    private planDataService: PlanDataService,
    private notificationService: NotificationService,
    private detectorRef: ChangeDetectorRef
  ) {
    Chart.register(
      annotationPlugin,
      LinearScale,
      LineController,
      LineElement,
      PointElement,
      TimeScale,
      Tooltip,
      Legend,
      Colors
    );
  }

  ngOnInit(): void {
    this.loadPlans(true);
  }

  selectedPlanChanged(plan?: Plan) {
    this.selectedPlan = plan;
    this.loadProjection();
  }

  private loadPlans(autoSelect: boolean = false) {
    this.plans$ = this.planDataService.findAll().pipe(
      catchError(() => {
        this.notificationService.alert({ title: 'Failed to load plans.' });
        return of([] as Plan[]);
      }),
      tap((plans) => {
        if (autoSelect && plans.length > 0) {
          this.selectedPlanChanged(plans[0]);
        } else {
          if (this.selectedPlan) {
            this.selectedPlanChanged(
              plans.find((p) => p.id === this.selectedPlan.id)
            );
          }
        }
      })
    );
  }
  private loadProjection() {
    if (this.selectedPlan) {
      this.planDataService
        .getProjection(this.selectedPlan.id)
        .subscribe((projection) => {
          const sets: string[] = Object.keys(projection[0]?.data ?? {});
          this.chartData = sets.map((set) => ({
            label: set,
            data: projection.map((line) => ({
              x: line.date.getTime(),
              y: line.data[set]
            })),
            pointStyle: false
          }));
          this.chartOptions.scales.x.min =
            projection[0]?.date.getTime() ?? null;
          this.chartOptions.scales.x.max =
            projection[projection.length - 1]?.date.getTime() ?? null;

          this.detectorRef.detectChanges();
        });
    } else {
      this.chartData = [];
    }
  }

  createPlan() {
    const dialogRef = this.dialog.open(CreatePlanDialogComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.planDataService.create(result).subscribe(() => {
          this.loadPlans();
        });
      }
    });
  }

  updatePlan() {
    const dialogRef = this.dialog.open(CreatePlanDialogComponent, {
      width: '500px',
      data: this.selectedPlan
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.planDataService
          .update(this.selectedPlan.id, result)
          .subscribe(() => {
            this.loadPlans();
          });
      }
    });
  }

  deletePlan() {
    this.notificationService.confirm({
      title: 'Delete Plan',
      message: `Are you sure you want to delete the plan ${this.selectedPlan.name}?`,
      confirmFn: () => {
        this.planDataService.remove(this.selectedPlan.id).subscribe(() => {
          this.selectedPlan = null;
          this.loadPlans();
        });
      }
    });
  }
}
