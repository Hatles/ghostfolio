import { Component, Input } from '@angular/core';

@Component({
  selector: 'gf-planned-order-list',
  templateUrl: './planned-order-list.component.html',
  styleUrls: ['./planned-order-list.component.scss']
})
export class PlannedOrderListComponent {
  @Input() planId!: string;
}
