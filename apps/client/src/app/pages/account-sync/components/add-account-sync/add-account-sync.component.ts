import { CreateAccountSyncDto } from '@ghostfolio/common/dtos/account-sync.dto';
import { AccountSyncProvidersResponse } from '@ghostfolio/common/interfaces/responses/account-sync-providers-response.interface';
import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { AccountSyncDataService } from '../../../../services/account-sync-data.service';

@Component({
  selector: 'gf-add-account-sync',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Add New Account Sync</h2>
    <form (ngSubmit)="onSubmit()">
      <div>
        <label for="providerId">Provider:</label>
        <select
          id="providerId"
          name="providerId"
          required
          [(ngModel)]="newAccountSync.providerId"
          (change)="onProviderChange($event)"
        >
          <option
            *ngFor="let provider of (syncProviders$ | async)?.providers"
            [value]="provider.id"
          >
            {{ provider.name }}
          </option>
        </select>
      </div>

      <div *ngIf="selectedProviderParameters$ | async as parameters">
        <div *ngFor="let param of parameters">
          <label [for]="param.id">{{ param.label }}:</label>
          <input
            required
            [id]="param.id"
            [name]="param.id"
            [type]="param.type"
            [(ngModel)]="newAccountSync.configuration[param.id]"
          />
        </div>
      </div>

      <div>
        <label for="syncFrequency">Sync Frequency:</label>
        <input
          id="syncFrequency"
          name="syncFrequency"
          required
          [(ngModel)]="newAccountSync.syncFrequency"
        />
      </div>
      <button type="submit">Add Sync</button>
    </form>
  `,
  styles: []
})
export class AddAccountSyncComponent implements OnInit {
  @Output() syncAdded = new EventEmitter<void>();

  newAccountSync: CreateAccountSyncDto = {
    providerId: '',
    configuration: {},
    syncFrequency: ''
  };

  syncProviders$: Observable<AccountSyncProvidersResponse>;
  selectedProviderParameters$: Observable<SyncProviderParameter[]>;

  constructor(private accountSyncDataService: AccountSyncDataService) {
    this.syncProviders$ = this.accountSyncDataService.getSyncProviders();
    this.selectedProviderParameters$ = this.syncProviders$.pipe(
      map((providers) => {
        const selectedProvider = providers.providers.find(
          (p) => p.id === this.newAccountSync.providerId
        );
        return selectedProvider ? selectedProvider.parameters : [];
      })
    );
  }

  ngOnInit(): void {
    /* empty */
  }

  onProviderChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.newAccountSync.providerId = selectElement.value;
    this.newAccountSync.configuration = {}; // Reset configuration when provider changes
  }

  onSubmit(): void {
    this.accountSyncDataService
      .createAccountSync(this.newAccountSync)
      .subscribe(() => {
        this.syncAdded.emit();
        // Reset form
        this.newAccountSync = {
          providerId: '',
          configuration: {},
          syncFrequency: ''
        };
      });
  }
}
