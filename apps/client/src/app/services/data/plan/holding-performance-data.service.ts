import { DataService } from '@ghostfolio/client/services/data.service';
import { PortfolioHoldingsResponse } from '@ghostfolio/common/interfaces';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HoldingPerformance } from '@prisma/client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HoldingPerformanceDataService {
  private apiUrl = '/api/v1/plans';

  constructor(
    private http: HttpClient,
    private dataService: DataService
  ) {}

  getHoldings(planId: string): Observable<PortfolioHoldingsResponse> {
    // return this.http.get<Holding[]>(`${this.apiUrl}/${planId}/holdings`, {
    //   params: {  }
    // });
    console.log(planId);
    return this.dataService.fetchPortfolioHoldings();
  }

  saveHoldingPerformance(
    planId: string,
    symbol: string,
    value: number
  ): Observable<HoldingPerformance> {
    return this.http.post<HoldingPerformance>(
      `${this.apiUrl}/${planId}/holding-performance`,
      { symbol, value }
    );
  }
}
