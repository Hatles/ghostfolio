import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HoldingPerformance } from '@prisma/client';
import { Observable } from 'rxjs';

export interface Holding {
  symbol: string;
  value: number;
}

@Injectable({
  providedIn: 'root'
})
export class HoldingPerformanceDataService {
  constructor(private http: HttpClient) {}

  getHoldings(planId: string, date: string): Observable<Holding[]> {
    return this.http.get<Holding[]>(`/api/plans/${planId}/holdings`, {
      params: { date }
    });
  }

  saveHoldingPerformance(
    planId: string,
    symbol: string,
    value: number
  ): Observable<HoldingPerformance> {
    return this.http.post<HoldingPerformance>(
      `/api/plans/${planId}/holding-performance`,
      { symbol, value }
    );
  }
}
