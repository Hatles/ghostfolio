import {
  CreateAccountSyncDto,
  UpdateAccountSyncDto
} from '@ghostfolio/common/dtos/account-sync.dto';
import { ManualSyncRequest } from '@ghostfolio/common/dtos/manual-sync-request.dto';
import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';
import { AccountSyncProvidersResponse } from '@ghostfolio/common/interfaces/responses/account-sync-providers-response.interface';
import { SyncJobStatus } from '@ghostfolio/common/interfaces/sync-job-status.interface';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AccountSyncDataService {
  constructor(private http: HttpClient) {}

  getAccountSyncs(): Observable<AccountSync[]> {
    return this.http.get<AccountSync[]>('/api/v1/account-syncs');
  }

  createAccountSync(
    accountSync: CreateAccountSyncDto
  ): Observable<AccountSync> {
    return this.http.post<AccountSync>('/api/v1/account-syncs', accountSync);
  }

  updateAccountSync(
    id: string,
    accountSync: UpdateAccountSyncDto
  ): Observable<AccountSync> {
    return this.http.put<AccountSync>(
      `/api/v1/account-syncs/${id}`,
      accountSync
    );
  }

  deleteAccountSync(id: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/account-syncs/${id}`);
  }

  getSyncProviders(): Observable<AccountSyncProvidersResponse> {
    return this.http.get<AccountSyncProvidersResponse>(
      '/api/v1/account-sync-providers'
    );
  }

  syncNow(
    id: string,
    manualParameters?: { [key: string]: any }
  ): Observable<{ message: string; jobId: string }> {
    return this.http.post<{ message: string; jobId: string }>(
      `/api/v1/account-syncs/${id}/sync`,
      {
        manualParameters: manualParameters ?? {}
      } as ManualSyncRequest
    );
  }

  getJobStatus(id: string, jobId: string): Observable<SyncJobStatus> {
    return this.http.get<SyncJobStatus>(
      `/api/v1/account-syncs/${id}/sync/${jobId}/status`
    );
  }

  sendJobResponse(
    id: string,
    jobId: string,
    response?: { [key: string]: any }
  ): Observable<string> {
    return this.http.post<string>(
      `/api/v1/account-syncs/${id}/sync/${jobId}/respond`,
      response ?? {}
    );
  }
}
