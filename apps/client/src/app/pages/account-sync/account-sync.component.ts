import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';

import { AccountSyncListComponent } from './components/account-sync-list/account-sync-list.component';
import { AddAccountSyncComponent } from './components/add-account-sync/add-account-sync.component';

@Component({
  selector: 'gf-account-sync',
  standalone: true,
  imports: [CommonModule, AccountSyncListComponent, AddAccountSyncComponent],
  template: `
    <h1>Account Synchronization</h1>
    <gf-add-account-sync (syncAdded)="onSyncAdded()"></gf-add-account-sync>
    <gf-account-sync-list></gf-account-sync-list>
  `,
  styles: []
})
export class AccountSyncComponent {
  @ViewChild(AccountSyncListComponent) listComponent: AccountSyncListComponent;

  onSyncAdded() {
    this.listComponent.refresh();
  }
}
