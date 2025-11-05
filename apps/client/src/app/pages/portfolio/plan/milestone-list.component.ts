import { Component, Input } from '@angular/core';

@Component({
  selector: 'gf-milestone-list',
  templateUrl: './milestone-list.component.html',
  styleUrls: ['./milestone-list.component.scss']
})
export class MilestoneListComponent {
  @Input() planId!: string;
}
