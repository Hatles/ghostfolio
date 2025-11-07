import { CreatePlannedOrderDto } from '@ghostfolio/api/app/plan/create-planned-order.dto';
import { PlannedActivity } from '@ghostfolio/api/app/plan/interfaces/planned-activities.interface';
import { UpdatePlannedOrderDto } from '@ghostfolio/api/app/plan/update-planned-order.dto';
import { DataService } from '@ghostfolio/client/services/data.service';
import {
  PlannedActivitiesResponse,
  PlannedActivityResponse,
  Filter
} from '@ghostfolio/common/interfaces';
import type { DateRange } from '@ghostfolio/common/types';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SortDirection } from '@angular/material/sort';
import { parseISO } from 'date-fns';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PlannedOrderDataService {
  private apiUrl = '/api/v1/planned-orders';

  constructor(
    private http: HttpClient,
    private dataService: DataService
  ) {}

  public findAll(
    planId: string,
    {
      filters,
      range,
      skip,
      sortColumn,
      sortDirection,
      take
    }: {
      filters?: Filter[];
      range?: DateRange;
      skip?: number;
      sortColumn?: string;
      sortDirection?: SortDirection;
      take?: number;
    }
  ): Observable<PlannedActivitiesResponse> {
    let params = this.dataService.buildFiltersAsQueryParams({ filters });

    params = params.append('planId', planId);

    if (range) {
      params = params.append('range', range);
    }

    if (skip) {
      params = params.append('skip', skip);
    }

    if (sortColumn) {
      params = params.append('sortColumn', sortColumn);
    }

    if (sortDirection) {
      params = params.append('sortDirection', sortDirection);
    }

    if (take) {
      params = params.append('take', take);
    }

    const result$ = this.http
      .get<{
        plannedActivities: (PlannedActivity & {
          createdAt: string;
          date: string;
          endDate: string;
        })[];
        count: number;
      }>(`${this.apiUrl}`, { params })
      .pipe(
        map(({ plannedActivities, count }) => {
          for (const activity of plannedActivities) {
            activity.createdAt = parseISO(activity.createdAt);
            activity.date = parseISO(activity.date);
            activity.endDate = activity.endDate
              ? parseISO(activity.endDate)
              : null;
          }
          return { plannedActivities, count } as PlannedActivitiesResponse;
        })
      );

    return result$;
  }

  public findOne(aActivityId: string) {
    return this.http
      .get<PlannedActivityResponse>(`${this.apiUrl}/${aActivityId}`)
      .pipe(
        map((activity) => {
          activity.createdAt = parseISO(
            activity.createdAt as unknown as string
          );
          activity.date = parseISO(activity.date as unknown as string);
          activity.endDate = activity.endDate
            ? parseISO(activity.endDate as unknown as string)
            : null;

          return activity;
        })
      );
  }

  create(plannedActivity: CreatePlannedOrderDto): Observable<PlannedActivity> {
    return this.http.post<PlannedActivity>(`${this.apiUrl}`, plannedActivity);
  }

  update(plannedActivity: UpdatePlannedOrderDto): Observable<PlannedActivity> {
    return this.http.put<PlannedActivity>(
      `${this.apiUrl}/${plannedActivity.id}`,
      plannedActivity
    );
  }

  remove(plannedActivityId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${plannedActivityId}`);
  }
}
