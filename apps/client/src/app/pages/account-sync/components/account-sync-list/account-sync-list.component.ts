import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';

import { CommonModule } from '@angular/common';
import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, syncOutline, trashOutline } from 'ionicons/icons';
import { Observable, BehaviorSubject } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { AccountSyncDataService } from '../../../../services/account-sync-data.service';

@Component({
  selector: 'gf-account-sync-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, IonIcon],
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
                (click)="triggerSync(sync.id)"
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

  constructor(private accountSyncDataService: AccountSyncDataService) {
    this.accountSyncs$ = this.refreshAccountSyncs$.pipe(
      switchMap(() => this.accountSyncDataService.getAccountSyncs())
    );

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

  triggerSync(id: string): void {
    this.syncingIds.push(id);
    this.accountSyncDataService.syncNow(id).subscribe(() => {
      this.syncingIds = this.syncingIds.filter((syncId) => syncId !== id);
      this.refresh();
    });
  }
}
