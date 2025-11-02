import { GfAccountsTableComponent } from '@ghostfolio/ui/accounts-table';

import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';

import { AccountSyncListComponent } from './components/account-sync-list/account-sync-list.component';
import { AddAccountSyncComponent } from './components/add-account-sync/add-account-sync.component';

@Component({
  selector: 'gf-account-sync',
  standalone: true,
  imports: [
    CommonModule,
    AccountSyncListComponent,
    AddAccountSyncComponent,
    GfAccountsTableComponent
  ],
  template: `
    <div class="container">
      <div class="row">
        <div class="col">
          <h1 class="d-none d-sm-block h3 mb-4 text-center" i18n>
            Account Synchronization
          </h1>
        </div>
      </div>
      <div class="row mb-5">
        <div class="col">
          <gf-add-account-sync
            (syncAdded)="onSyncAdded()"
          ></gf-add-account-sync>
        </div>
      </div>
      <div class="row">
        <div class="col">
          <gf-account-sync-list></gf-account-sync-list>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AccountSyncComponent {
  @ViewChild(AccountSyncListComponent) listComponent: AccountSyncListComponent;

  onSyncAdded() {
    this.listComponent.refresh();
  }
}
