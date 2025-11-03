import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';
import { AccountSyncProvidersResponse } from '@ghostfolio/common/interfaces/responses/account-sync-providers-response.interface';
// New import
import { SyncJobStatus } from '@ghostfolio/common/interfaces/sync-job-status.interface';
import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

// New import
import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, syncOutline, trashOutline } from 'ionicons/icons';
import {
  BehaviorSubject,
  EMPTY,
  expand,
  map,
  Observable,
  takeWhile,
  throwError,
  timer
} from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

// New import
import { AccountSyncDataService } from '../../../../services/account-sync-data.service';
import { ManualSyncModalComponent } from '../manual-sync-modal/manual-sync-modal.component';

@Component({
  selector: 'gf-account-sync-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    IonIcon,
    MatDialogModule
  ], // Added MatDialogModule
  template: `
    <div class="overflow-x-auto">
      <h1 class="d-none d-sm-block h3 mb-3" i18n>
        Account Sync Configurations
      </h1>
      <div
        *ngIf="(accountSyncs$ | async)?.length === 0"
        class="alert alert-info"
      >
        No account syncs configured yet.
      </div>
      <div *ngIf="(accountSyncs$ | async)?.length > 0">
        <table class="gf-table w-100" mat-table [dataSource]="accountSyncs$">
          <!-- Name Column -->
          <ng-container matColumnDef="name">
            <th *matHeaderCellDef mat-header-cell>Name</th>
            <td *matCellDef="let sync" mat-cell>{{ sync.name }}</td>
          </ng-container>

          <!-- Provider Column -->
          <ng-container matColumnDef="provider">
            <th *matHeaderCellDef mat-header-cell>Provider</th>
            <td *matCellDef="let sync" mat-cell>{{ sync.providerId }}</td>
          </ng-container>

          <!-- Sync Frequency Column -->
          <ng-container matColumnDef="syncFrequency">
            <th *matHeaderCellDef mat-header-cell>Sync Frequency</th>
            <td *matCellDef="let sync" mat-cell>{{ sync.syncFrequency }}</td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th *matHeaderCellDef mat-header-cell>Status</th>
            <td *matCellDef="let sync" mat-cell>
              {{ sync.status }}
              <span
                *ngIf="syncingIds.includes(sync.id)"
                class="badge bg-primary ms-1"
                >Syncing...</span
              >
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th *matHeaderCellDef mat-header-cell></th>
            <td *matCellDef="let sync" class="text-end" mat-cell>
              <button mat-icon-button (click)="editSync(sync)">
                <ion-icon name="create-outline"></ion-icon>
              </button>
              <button
                class="ms-2"
                mat-icon-button
                (click)="deleteSync(sync.id)"
              >
                <ion-icon name="trash-outline"></ion-icon>
              </button>
              <button
                class="ms-2"
                mat-icon-button
                [disabled]="syncingIds.includes(sync.id)"
                (click)="triggerSync(sync)"
              >
                <ion-icon name="sync-outline"></ion-icon>
              </button>
            </td>
          </ng-container>

          <tr *matHeaderRowDef="displayedColumns" mat-header-row></tr>
          <tr *matRowDef="let row; columns: displayedColumns" mat-row></tr>
        </table>
      </div>
    </div>
  `,
  styles: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AccountSyncListComponent implements OnInit {
  accountSyncs$: Observable<AccountSync[]>;
  displayedColumns: string[] = [
    'name',
    'provider',
    'syncFrequency',
    'status',
    'actions'
  ];
  syncingIds: string[] = [];

  private refreshAccountSyncs$ = new BehaviorSubject<void>(undefined);
  private syncProviders$: Observable<AccountSyncProvidersResponse>;

  constructor(
    private accountSyncDataService: AccountSyncDataService,
    private dialog: MatDialog // Injected MatDialog
  ) {
    this.accountSyncs$ = this.refreshAccountSyncs$.pipe(
      switchMap(() => this.accountSyncDataService.getAccountSyncs())
    );
    this.syncProviders$ = this.accountSyncDataService.getSyncProviders();

    addIcons({ createOutline, trashOutline, syncOutline });
  }

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.refreshAccountSyncs$.next();
  }

  editSync(sync: AccountSync): void {
    console.log('Edit sync:', sync);
    // Implement navigation to an edit form or open a dialog
  }

  deleteSync(id: string): void {
    if (confirm('Are you sure you want to delete this account sync?')) {
      this.accountSyncDataService.deleteAccountSync(id).subscribe(() => {
        this.refresh();
      });
    }
  }

  triggerSync(sync: AccountSync): void {
    this.syncProviders$.subscribe((providers) => {
      const provider = providers.providers.find(
        (provider) => provider.id === sync.providerId
      );

      if (!provider) {
        throw new Error('Provider does not exist');
      }

      const manualParameters: SyncProviderParameter[] =
        provider.parameters.filter((p) => p.manual);

      if (manualParameters.length > 0) {
        this.openParametersModal('Manual Sync', manualParameters).subscribe(
          (manualSyncRequest) => {
            if (manualSyncRequest) {
              this.runSyncNow(sync, manualSyncRequest);
            }
          }
        );
      } else {
        this.runSyncNow(sync);
      }
    });
  }

  private openParametersModal<
    T extends { [key: string]: any } = { [key: string]: any }
  >(
    title: string,
    parameters: SyncProviderParameter<T>[]
  ): Observable<T | null> {
    const dialogRef = this.dialog.open<ManualSyncModalComponent, any, T | null>(
      ManualSyncModalComponent,
      {
        width: '400px',
        data: { title: title, parameters: parameters }
      }
    );

    return dialogRef.afterClosed();
  }

  private runSyncNow(sync: AccountSync, manualSyncRequest?: any): void {
    this.syncingIds.push(sync.id);

    this.accountSyncDataService.syncNow(sync.id, manualSyncRequest).subscribe(
      (result) => {
        this.syncingIds = this.syncingIds.filter(
          (syncId) => syncId !== sync.id
        );
        this.refresh();

        this.trackJobStatus(sync, result.jobId);
      },
      (error) => {
        this.syncingIds = this.syncingIds.filter(
          (syncId) => syncId !== sync.id
        );
        console.error('Manual sync failed:', error);
        // todo: display error to user
      }
    );
  }

  private trackJobStatus(sync: AccountSync, jobId: string) {
    const pollInterval = 2000; // Poll every 2 seconds

    const getJobStatus = () =>
      this.accountSyncDataService.getJobStatus(sync.id, jobId);

    const subscription = getJobStatus()
      .pipe(
        expand((status) => {
          console.log('Job status:', status);

          if (status.status === 'completed') {
            console.log('Sync completed successfully:', status.result);
            this.refresh();
            return EMPTY;
          } else if (
            status.status === 'failed' ||
            status.status === 'unknown'
          ) {
            console.error('Sync failed:', status.error);
            return EMPTY;
          } else if (status.request) {
            // Request pending - send response with null data
            return this.openParametersModal(
              status.request.title ?? 'Sync Request',
              status.request.parameters
            ).pipe(
              switchMap((result) => {
                console.log('Sending response for pending request', result);
                return this.accountSyncDataService
                  .sendJobResponse(sync.id, jobId, result)
                  .pipe(
                    map(() => {
                      console.log('Sent response for pending request', result);
                      return status;
                    }),
                    catchError((error) => {
                      console.error('Failed to send job response:', error);
                      return throwError(error);
                    })
                  );
              }),
              switchMap(() =>
                timer(pollInterval).pipe(switchMap(() => getJobStatus()))
              )
            );
          }

          return timer(pollInterval).pipe(switchMap(() => getJobStatus()));
        }),
        takeWhile((status) => {
          return (
            status.status !== 'completed' &&
            status.status !== 'failed' &&
            status.status !== 'unknown'
          );
        }, true)
      )

      .subscribe({
        next: (status: SyncJobStatus) => {
          console.log('Job status:', status);
        },
        error: (error) => {
          console.error('Error polling job status:', error);
          // TODO: display error to user
        },
        complete: () => {
          console.log('Job status polling completed');
          if (subscription) {
            subscription.unsubscribe();
          }
        }
      });
  }
}
