import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';

import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { AccountSyncDataService } from '../../../../services/account-sync-data.service';

@Component({
  selector: 'gf-account-sync-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Account Sync Configurations</h2>
    <div *ngIf="(accountSyncs$ | async)?.length === 0">
      <p>No account syncs configured yet.</p>
    </div>
    <div *ngIf="(accountSyncs$ | async)?.length > 0">
      <ul>
        <li *ngFor="let sync of accountSyncs$ | async">
          {{ sync.providerId }} - {{ sync.syncFrequency }} - {{ sync.status }}
          <span *ngIf="syncingIds.includes(sync.id)"> (Syncing...)</span>
          <button (click)="editSync(sync)">Edit</button>
          <button (click)="deleteSync(sync.id)">Delete</button>
          <button
            [disabled]="syncingIds.includes(sync.id)"
            (click)="triggerSync(sync.id)"
          >
            Sync Now
          </button>
        </li>
      </ul>
    </div>
  `,
  styles: []
})
export class AccountSyncListComponent implements OnInit {
  accountSyncs$: Observable<AccountSync[]>;
  syncingIds: string[] = [];

  private refreshAccountSyncs$ = new BehaviorSubject<void>(undefined);

  constructor(private accountSyncDataService: AccountSyncDataService) {
    this.accountSyncs$ = this.refreshAccountSyncs$.pipe(
      switchMap(() => this.accountSyncDataService.getAccountSyncs())
    );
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
