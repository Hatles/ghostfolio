import { PortfolioPosition } from '@ghostfolio/common/interfaces';

import { Component, Input, OnInit } from '@angular/core';

import { HoldingPerformanceDataService } from '../../../services/data/plan/holding-performance-data.service';

@Component({
  selector: 'gf-holding-list',
  templateUrl: './holding-list.component.html',
  styleUrls: ['./holding-list.component.scss']
})
export class HoldingListComponent implements OnInit {
  @Input() planId: string;

  holdings: PortfolioPosition[] = [];

  constructor(
    private holdingPerformanceDataService: HoldingPerformanceDataService
  ) {}

  ngOnInit(): void {
    this.holdingPerformanceDataService
      .getHoldings(this.planId)
      .subscribe((holdings) => {
        this.holdings = holdings.holdings;
      });
  }

  savePerformance(symbol: string, value: string) {
    this.holdingPerformanceDataService
      .saveHoldingPerformance(this.planId, symbol, parseFloat(value))
      .subscribe();
  }
}
