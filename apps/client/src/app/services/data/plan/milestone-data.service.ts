import { CreateMilestoneDto } from '@ghostfolio/api/app/plan/create-milestone.dto';
import { UpdateMilestoneDto } from '@ghostfolio/api/app/plan/update-milestone.dto';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Milestone } from '@prisma/client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MilestoneDataService {
  constructor(private http: HttpClient) {}

  findAll(planId: string): Observable<Milestone[]> {
    return this.http.get<Milestone[]>(`/api/plans/${planId}/milestones`);
  }

  findOne(planId: string, milestoneId: string): Observable<Milestone> {
    return this.http.get<Milestone>(
      `/api/plans/${planId}/milestones/${milestoneId}`
    );
  }

  create(planId: string, milestone: CreateMilestoneDto): Observable<Milestone> {
    return this.http.post<Milestone>(
      `/api/plans/${planId}/milestones`,
      milestone
    );
  }

  update(
    planId: string,
    milestoneId: string,
    milestone: UpdateMilestoneDto
  ): Observable<Milestone> {
    return this.http.put<Milestone>(
      `/api/plans/${planId}/milestones/${milestoneId}`,
      milestone
    );
  }

  remove(planId: string, milestoneId: string): Observable<void> {
    return this.http.delete<void>(
      `/api/plans/${planId}/milestones/${milestoneId}`
    );
  }
}
