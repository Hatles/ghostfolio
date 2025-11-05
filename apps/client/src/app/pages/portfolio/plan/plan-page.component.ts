import { Component } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';

import { PlanDataService } from '../../../services/data/plan/plan-data.service';
import { HoldingListComponent } from './holding-list.component';
import { MilestoneListComponent } from './milestone-list.component';
import { PlanFormComponent } from './plan-form.component';
import { PlanListComponent } from './plan-list.component';
import { PlannedOrderListComponent } from './planned-order-list.component';

@Component({
  selector: 'gf-plan-page',
  templateUrl: './plan-page.component.html',
  imports: [
    PlanListComponent,
    PlanFormComponent,
    HoldingListComponent,
    MilestoneListComponent,
    PlannedOrderListComponent,
    BaseChartDirective
  ],
  styleUrls: ['./plan-page.component.scss']
})
export class PlanPageComponent {
  showForm = false;
  selectedPlan: any;

  chartData: any[] = [];
  chartLabels: string[] = [];
  chartOptions = { responsive: true };
  chartLegend = true;
  chartType = 'line';

  constructor(private planDataService: PlanDataService) {}

  selectPlan(plan: any) {
    this.selectedPlan = plan;
    this.planDataService.getProjection(plan.id).subscribe((projection) => {
      this.chartData = [
        { data: projection.map((p) => p.value), label: 'Projection' }
      ];
      this.chartLabels = projection.map((p) => p.date);
    });
  }
}
