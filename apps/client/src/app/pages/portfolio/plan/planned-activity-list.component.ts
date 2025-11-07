import { CreateOrderDto } from '@ghostfolio/api/app/order/create-order.dto';
import { UpdateOrderDto } from '@ghostfolio/api/app/order/update-order.dto';
import { PlannedActivity } from '@ghostfolio/api/app/plan/interfaces/planned-activities.interface';
import { NotificationService } from '@ghostfolio/client/core/notification/notification.service';
import { GfCreateOrUpdatePlannedActivityDialogComponent } from '@ghostfolio/client/pages/portfolio/plan/create-or-update-planned-activity-dialog/create-or-update-planned-activity-dialog.component';
import { CreateOrUpdatePlannedActivityDialogParams } from '@ghostfolio/client/pages/portfolio/plan/create-or-update-planned-activity-dialog/interfaces/interfaces';
import { ImpersonationStorageService } from '@ghostfolio/client/services/impersonation-storage.service';
import { UserService } from '@ghostfolio/client/services/user/user.service';
import { PlannedActivitiesResponse, User } from '@ghostfolio/common/interfaces';

import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline } from 'ionicons/icons';
import { DeviceDetectorService } from 'ngx-device-detector';
import { Observable, of, Subject } from 'rxjs';
import { catchError, takeUntil } from 'rxjs/operators';

import { PlannedOrderDataService } from '../../../services/data/plan/planned-order-data.service';

@Component({
  selector: 'gf-planned-activity-list',
  templateUrl: './planned-activity-list.component.html',
  imports: [
    MatIconButton,
    DatePipe,
    CurrencyPipe,
    AsyncPipe,
    MatButton,
    IonIcon
  ],
  styleUrls: ['./planned-activity-list.component.scss']
})
export class PlannedActivityListComponent implements OnInit {
  @Input() planId!: string;

  public plannedActivities$: Observable<PlannedActivitiesResponse>;

  public deviceType: string;
  public hasImpersonationId: boolean;
  public hasPermissionToCreatePlannedActivity: boolean;
  public hasPermissionToDeletePlannedActivity: boolean;
  public user: User;

  private unsubscribeSubject = new Subject<void>();

  public constructor(
    private changeDetectorRef: ChangeDetectorRef,
    private dialog: MatDialog,
    private plannedOrderDataService: PlannedOrderDataService,
    private notificationService: NotificationService,
    private userService: UserService,
    private impersonationStorageService: ImpersonationStorageService,
    private deviceService: DeviceDetectorService
  ) {
    addIcons({ createOutline, trashOutline });
  }

  public ngOnInit(): void {
    this.deviceType = this.deviceService.getDeviceInfo().deviceType;

    this.impersonationStorageService
      .onChangeHasImpersonation()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((impersonationId) => {
        this.hasImpersonationId = !!impersonationId;
      });

    this.userService.stateChanged
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((state) => {
        if (state?.user) {
          this.updateUser(state.user);

          this.loadPlannedActivities();

          this.changeDetectorRef.markForCheck();
        }
      });

    this.loadPlannedActivities();
  }

  private loadPlannedActivities(): void {
    this.plannedActivities$ = this.plannedOrderDataService
      .findAll(this.planId, {})
      .pipe(
        catchError(() => {
          this.notificationService.alert({
            title: 'Failed to load planned activities.'
          });

          const empty: PlannedActivitiesResponse = {
            plannedActivities: [],
            count: 0
          };
          return of(empty);
        })
      );
    this.changeDetectorRef.detectChanges();
  }

  public openUpdatePlannedActivityDialog(aActivity: PlannedActivity) {
    const dialogRef = this.dialog.open<
      GfCreateOrUpdatePlannedActivityDialogComponent,
      CreateOrUpdatePlannedActivityDialogParams
    >(GfCreateOrUpdatePlannedActivityDialogComponent, {
      data: {
        plannedActivity: aActivity,
        accounts: this.user?.accounts,
        user: this.user
      },
      height: this.deviceType === 'mobile' ? '98vh' : '80vh',
      width: this.deviceType === 'mobile' ? '100vw' : '50rem'
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((activity: UpdateOrderDto) => {
        if (activity) {
          this.plannedOrderDataService
            .update(activity)
            .pipe(takeUntil(this.unsubscribeSubject))
            .subscribe({
              next: () => {
                this.loadPlannedActivities();
              }
            });
        }

        // this.router.navigate(['.'], { relativeTo: this.route });
      });
  }

  public ngOnDestroy() {
    this.unsubscribeSubject.next();
    this.unsubscribeSubject.complete();
  }

  public openCreatePlannedActivityDialog(aActivity?: PlannedActivity) {
    this.userService
      .get()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((user) => {
        this.updateUser(user);

        const dialogRef = this.dialog.open<
          GfCreateOrUpdatePlannedActivityDialogComponent,
          CreateOrUpdatePlannedActivityDialogParams
        >(GfCreateOrUpdatePlannedActivityDialogComponent, {
          data: {
            accounts: this.user?.accounts,
            plannedActivity: {
              ...aActivity,
              planId: this.planId,
              accountId: aActivity?.accountId,
              date: new Date(),
              id: null,
              fee: 0,
              type: aActivity?.type ?? 'BUY',
              unitPrice: null
            },
            user: this.user
          },
          height: this.deviceType === 'mobile' ? '98vh' : '80vh',
          width: this.deviceType === 'mobile' ? '100vw' : '50rem'
        });

        dialogRef
          .afterClosed()
          .pipe(takeUntil(this.unsubscribeSubject))
          .subscribe((transaction: CreateOrderDto | null) => {
            if (transaction) {
              this.plannedOrderDataService.create(transaction).subscribe({
                next: () => {
                  this.userService
                    .get(true)
                    .pipe(takeUntil(this.unsubscribeSubject))
                    .subscribe();

                  this.loadPlannedActivities();
                }
              });
            }

            // this.router.navigate(['.'], { relativeTo: this.route });
          });
      });
  }

  public onDeletePlannedActivity(activity: PlannedActivity): void {
    this.notificationService.confirm({
      title: 'Delete Planned Activity',
      message: `Are you sure you want to delete the planned activity?`,
      confirmFn: () => {
        this.plannedOrderDataService.remove(activity.id).subscribe(
          () => {
            this.loadPlannedActivities();
          },
          () =>
            this.notificationService.alert({
              title: 'Failed to delete planned activity.'
            })
        );
      }
    });
  }

  private updateUser(aUser: User) {
    this.user = aUser;

    // this.hasPermissionToCreatePlannedActivity =
    //   !this.hasImpersonationId &&
    //   hasPermission(this.user.permissions, permissions.createActivity);
    // this.hasPermissionToDeletePlannedActivity =
    //   !this.hasImpersonationId &&
    //   hasPermission(this.user.permissions, permissions.deleteActivity);
  }
}
