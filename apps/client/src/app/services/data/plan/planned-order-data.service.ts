import { UpdateOrderDto } from '@ghostfolio/api/app/order/update-order.dto';
import { CreatePlannedOrderDto } from '@ghostfolio/api/app/plan/create-planned-order.dto';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PlannedOrder } from '@prisma/client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlannedOrderDataService {
  constructor(private http: HttpClient) {}

  findAll(planId: string): Observable<PlannedOrder[]> {
    return this.http.get<PlannedOrder[]>(`/api/plans/${planId}/planned-orders`);
  }

  findOne(planId: string, plannedOrderId: string): Observable<PlannedOrder> {
    return this.http.get<PlannedOrder>(
      `/api/plans/${planId}/planned-orders/${plannedOrderId}`
    );
  }

  create(
    planId: string,
    plannedOrder: CreatePlannedOrderDto
  ): Observable<PlannedOrder> {
    return this.http.post<PlannedOrder>(
      `/api/plans/${planId}/planned-orders`,
      plannedOrder
    );
  }

  update(
    planId: string,
    plannedOrderId: string,
    plannedOrder: UpdateOrderDto
  ): Observable<PlannedOrder> {
    return this.http.put<PlannedOrder>(
      `/api/plans/${planId}/planned-orders/${plannedOrderId}`,
      plannedOrder
    );
  }

  remove(planId: string, plannedOrderId: string): Observable<void> {
    return this.http.delete<void>(
      `/api/plans/${planId}/planned-orders/${plannedOrderId}`
    );
  }
}
