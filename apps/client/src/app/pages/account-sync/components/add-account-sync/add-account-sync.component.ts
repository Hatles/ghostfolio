import { CreateAccountSyncDto } from '@ghostfolio/common/dtos/account-sync.dto';
import { AccountSyncProvidersResponse } from '@ghostfolio/common/interfaces/responses/account-sync-providers-response.interface';
import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { AccountSyncDataService } from '../../../../services/account-sync-data.service';

@Component({
  selector: 'gf-add-account-sync',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <h1 class="d-none d-sm-block h3 mb-3" i18n>Add New Account Sync</h1>
    <form (ngSubmit)="onSubmit()">
      <div *ngIf="error" class="alert alert-danger">{{ error }}</div>
      <div>
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input
            matInput
            name="name"
            required
            [(ngModel)]="newAccountSync.name"
          />
        </mat-form-field>
      </div>

      <div>
        <mat-form-field appearance="outline">
          <mat-label>Provider</mat-label>
          <mat-select
            name="providerId"
            required
            [(ngModel)]="newAccountSync.providerId"
            (selectionChange)="onProviderChange($event)"
          >
            <mat-option
              *ngFor="let provider of (syncProviders$ | async)?.providers"
              [value]="provider.id"
            >
              {{ provider.name }}
            </mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div *ngIf="selectedProviderParameters$ | async as parameters">
        <div *ngFor="let param of parameters">
          <mat-form-field appearance="outline">
            <mat-label>{{ param.label }}</mat-label>
            <input
              matInput
              required
              [name]="param.id"
              [type]="param.type"
              [(ngModel)]="newAccountSync.configuration[param.id]"
            />
          </mat-form-field>
        </div>
      </div>

      <div>
        <mat-form-field appearance="outline">
          <mat-label>Sync Frequency</mat-label>
          <mat-select
            name="syncFrequency"
            required
            [(ngModel)]="newAccountSync.syncFrequency"
          >
            <mat-option value="never">Never</mat-option>
            <mat-option value="daily">Daily</mat-option>
            <mat-option value="weekly">Weekly</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div>
        <button color="primary" mat-raised-button type="submit">
          Add Sync
        </button>
      </div>
    </form>
  `,
  styles: []
})
export class AddAccountSyncComponent implements OnInit {
  @Output() syncAdded = new EventEmitter<void>();

  newAccountSync: CreateAccountSyncDto = {
    name: '',
    providerId: '',
    configuration: {},
    syncFrequency: ''
  };

  syncProviders$: Observable<AccountSyncProvidersResponse>;
  selectedProviderParameters$: Observable<SyncProviderParameter[]>;
  error: string;

  private selectedProviderId$ = new BehaviorSubject<string>(null);

  constructor(private accountSyncDataService: AccountSyncDataService) {
    this.syncProviders$ = this.accountSyncDataService.getSyncProviders();
    this.selectedProviderParameters$ = this.selectedProviderId$.pipe(
      switchMap((providerId) => {
        return this.syncProviders$.pipe(
          map((providers) => {
            const selectedProvider = providers.providers.find(
              (p) => p.id === providerId
            );
            return selectedProvider
              ? selectedProvider.parameters.filter((p) => !p.manual)
              : [];
          })
        );
      })
    );
  }

  ngOnInit(): void {
    /* empty */
  }

  onProviderChange(event: MatSelectChange): void {
    this.newAccountSync.providerId = event.value;
    this.selectedProviderId$.next(event.value);
    this.newAccountSync.configuration = {}; // Reset configuration when provider changes
  }

  onSubmit(): void {
    this.error = null;
    this.accountSyncDataService
      .createAccountSync(this.newAccountSync)
      .subscribe(
        () => {
          this.syncAdded.emit();
          // Reset form
          this.newAccountSync = {
            name: '',
            providerId: '',
            configuration: {},
            syncFrequency: ''
          };
        },
        (error) => {
          this.error = error.message;
          console.error(error);
        }
      );
  }
}
