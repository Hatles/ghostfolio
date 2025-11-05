import { CreatePlanDto } from '@ghostfolio/api/app/plan/create-plan.dto';
import { UpdatePlanDto } from '@ghostfolio/api/app/plan/update-plan.dto';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Plan } from '@prisma/client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlanDataService {
  private apiUrl = '/api/plans';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Plan[]> {
    return this.http.get<Plan[]>(this.apiUrl);
  }

  findOne(id: string): Observable<Plan> {
    return this.http.get<Plan>(`${this.apiUrl}/${id}`);
  }

  create(plan: CreatePlanDto): Observable<Plan> {
    return this.http.post<Plan>(this.apiUrl, plan);
  }

  update(id: string, plan: UpdatePlanDto): Observable<Plan> {
    return this.http.put<Plan>(`${this.apiUrl}/${id}`, plan);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getProjection(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/projection`);
  }
}
