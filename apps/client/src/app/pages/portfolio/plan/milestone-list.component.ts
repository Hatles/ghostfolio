import { NotificationService } from '@ghostfolio/client/core/notification/notification.service';
import { MilestoneDataService } from '@ghostfolio/client/services/data/plan/milestone-data.service';

import { ONE } from '@angular/cdk/keycodes';
import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';
import { Milestone } from '@prisma/client';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { CreateMilestoneDialogComponent } from './create-milestone-dialog/create-milestone-dialog.component';

@Component({
  selector: 'gf-milestone-list',
  imports: [AsyncPipe, DatePipe, MatButton, IonIcon, MatIconButton],
  templateUrl: './milestone-list.component.html',
  styleUrls: ['./milestone-list.component.scss']
})
export class MilestoneListComponent implements OnInit {
  @Input() planId!: string;

  public milestones$: Observable<Milestone[]>;

  public constructor(
    private detectorRef: ChangeDetectorRef,
    private dialog: MatDialog,
    private milestoneDataService: MilestoneDataService,
    private notificationService: NotificationService
  ) {}

  public ngOnInit(): void {
    this.loadMilestones();
  }

  private loadMilestones(): void {
    this.milestones$ = this.milestoneDataService.findAll(this.planId).pipe(
      catchError(() => {
        this.notificationService.alert({ title: 'Failed to load milestones.' });
        return of([]);
      })
    );
    this.detectorRef.detectChanges();
  }

  public onAddMilestone(): void {
    const dialogRef = this.dialog.open(CreateMilestoneDialogComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.milestoneDataService.create(this.planId, result).subscribe(
          () => {
            this.loadMilestones();
          },
          () =>
            this.notificationService.alert({
              title: 'Failed to create milestone.'
            })
        );
      }
    });
  }

  public onEditMilestone(milestone: Milestone): void {
    const dialogRef = this.dialog.open(CreateMilestoneDialogComponent, {
      width: '500px',
      data: { milestone: milestone }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.milestoneDataService
          .update(this.planId, milestone.id, result)
          .subscribe(
            () => {
              this.loadMilestones();
            },
            () =>
              this.notificationService.alert({
                title: 'Failed to create milestone.'
              })
          );
      }
    });
  }

  public onDeleteMilestone(mileston: Milestone): void {
    this.notificationService.confirm({
      title: 'Delete Milestone',
      message: `Are you sure you want to delete the milestone?`,
      confirmFn: () => {
        this.milestoneDataService.remove(this.planId, mileston.id).subscribe(
          () => {
            this.loadMilestones();
          },
          () =>
            this.notificationService.alert({
              title: 'Failed to create milestone.'
            })
        );
      }
    });
  }

  protected readonly ONE = ONE;
}
