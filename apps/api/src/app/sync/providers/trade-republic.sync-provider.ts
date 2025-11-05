import { SyncProvider as SyncProviderDecorator } from '@ghostfolio/api/app/sync/sync-provider.decorator';
import {
  SyncContext,
  SyncProvider
} from '@ghostfolio/common/interfaces/sync-provider.interface';
import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Injectable } from '@nestjs/common';

// Import ManualSyncRequest DTO

// Dummy Trade Republic API Service (simulated)
function headersToDict(headers: Headers): { [key: string]: any } {
  const extractedHeaders: { [key: string]: any } = {};
  headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') {
      const cookies = value.split(';');
      const parsedCookies: { [key: string]: string } = {};
      cookies.forEach((cookie) => {
        const parts = cookie.split('=');
        if (parts.length >= 2) {
          parsedCookies[parts[0].trim()] = parts.slice(1).join('=').trim();
        }
      });
      extractedHeaders[key] = parsedCookies;
    } else {
      extractedHeaders[key] = value;
    }
  });
  return extractedHeaders;
}

class TradeRepublicApiService {
  async authenticate(
    phoneNumber: string,
    pin: string,
    syncContext: SyncContext
  ): Promise<string> {
    console.log(`Authenticating with phone: ${phoneNumber}, pin: ${pin}`);

    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      'Content-Type': 'application/json'
    };

    const response = await fetch(
      'https://api.traderepublic.com/api/v1/auth/web/login',
      {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ phoneNumber, pin })
      }
    );

    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(
        'Failed to initialize connection. Check your phone number and PIN. status: ' +
          response.status +
          ' ' +
          response.statusText +
          ' body: ' +
          responseBody
      );
    }

    const responseJson = await response.json();

    const processId = responseJson.processId;
    if (!processId) {
      throw new Error(
        'Failed to initialize connection. Check your phone number and PIN.'
      );
    }

    const syncResponse = await syncContext.waitRequestResponse({
      title: '2FA',
      parameters: [
        {
          id: 'twoFactorCode',
          label: 'Two Factor Code',
          required: true,
          type: 'password'
        }
      ]
    }); // Use provided 2FA code or a dummy one

    console.log(syncResponse);

    const { twoFactorCode } = syncResponse;

    if (!twoFactorCode) {
      throw new Error('Failed to get 2fa code');
    }

    const verifyResponse = await fetch(
      `https://api.traderepublic.com/api/v1/auth/web/login/${processId}/${twoFactorCode}`,
      {
        method: 'POST',
        headers: headers
      }
    );

    if (!verifyResponse.ok) {
      throw new Error('Device verification failed. Check the code and retry.');
    }

    const responseHeaders = headersToDict(verifyResponse.headers);
    const sessionToken = responseHeaders['set-cookie']?.['tr_external_id'];

    if (!sessionToken) {
      throw new Error('Session token not found.');
    }

    console.log('✅ Device verified successfully!');
    console.log('✅ Session token found!');

    return sessionToken;
  }

  async fetchData(
    sessionToken: string,
    manualParameters: { [key: string]: any }
  ): Promise<any> {
    console.log(
      `Fetching data with session token: ${sessionToken}, manual parameters:`,
      manualParameters
    );

    // Simulate API unavailability (FR-013)
    if (manualParameters['apiUnavailable'] === 'true') {
      throw new Error(
        'Trade Republic API is currently unavailable. Please try again later.'
      );
    }

    // Simulate validation for manual parameters (FR-012)
    if (manualParameters['invalidParam'] === 'true') {
      throw new Error('Invalid manual parameter: invalidParam cannot be true.');
    }

    // WebSocket connection
    const websocket = new WebSocket('wss://api.traderepublic.com');

    return new Promise((resolve, reject) => {
      websocket.onopen = async () => {
        console.log('✅ WebSocket connection established.');

        const localeConfig = {
          locale: 'fr',
          platformId: 'webtrading',
          platformVersion: 'safari - 18.3.0',
          clientId: 'app.traderepublic.com',
          clientVersion: '3.151.3'
        };
        websocket.send(`connect 31 ${JSON.stringify(localeConfig)}`);

        // Wait for connection response
        await new Promise((res) => {
          websocket.onmessage = (event) => {
            if (event.data.toString().includes('connected')) {
              res(null);
            }
          };
        });

        // Fetch all transactions
        const allTransactions = await this.fetchAllTransactions(
          websocket,
          sessionToken
        );

        // Fetch profile cash
        const profileCash = await this.profileCash(websocket, sessionToken);

        websocket.close();
        resolve({ transactions: allTransactions, profileCash: profileCash });
      };

      websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(new Error('WebSocket connection error.'));
      };

      websocket.onclose = () => {
        console.log('WebSocket connection closed.');
      };
    });
  }

  private async fetchAllTransactions(
    websocket: WebSocket,
    sessionToken: string
  ): Promise<any[]> {
    const allData: any[] = [];
    let messageId = 0;
    let afterCursor: string | null = null;

    while (true) {
      const payload: { type: string; token: string; after?: string } = {
        type: 'timelineTransactions',
        token: sessionToken
      };
      if (afterCursor) {
        payload.after = afterCursor;
      }

      messageId++;
      websocket.send(`sub ${messageId} ${JSON.stringify(payload)}`);

      const response = await new Promise<string>((res) => {
        websocket.onmessage = (event) => {
          res(event.data.toString());
        };
      });

      websocket.send(`unsub ${messageId}`);
      // Wait for unsub confirmation
      await new Promise((res) => {
        websocket.onmessage = () => {
          res(null);
        };
      });

      const start_index = response.indexOf('{');
      const end_index = response.lastIndexOf('}');
      const responseData = JSON.parse(
        response.substring(start_index, end_index + 1)
      );

      if (!responseData.items || responseData.items.length === 0) {
        break;
      }

      // Assuming extract_details is always true for now, or can be passed as a parameter
      for (const transaction of responseData.items) {
        const transactionId = transaction.id;
        if (transactionId) {
          const details = await this.fetchTransactionDetails(
            websocket,
            transactionId,
            sessionToken,
            messageId
          );
          transaction.details = details; // Add details under a new key
        }
        allData.push(transaction);
      }

      afterCursor = responseData.cursors?.after;
      if (!afterCursor) {
        break;
      }
    }
    return allData;
  }

  private async fetchTransactionDetails(
    websocket: WebSocket,
    transactionId: string,
    sessionToken: string,
    messageId: number
  ): Promise<any> {
    const payload = {
      type: 'timelineDetailV2',
      id: transactionId,
      token: sessionToken
    };
    messageId++;
    websocket.send(`sub ${messageId} ${JSON.stringify(payload)}`);

    const response = await new Promise<string>((res) => {
      websocket.onmessage = (event) => {
        res(event.data.toString());
      };
    });

    websocket.send(`unsub ${messageId}`);
    await new Promise((res) => {
      websocket.onmessage = () => {
        res(null);
      };
    });

    const start_index = response.indexOf('{');
    const end_index = response.lastIndexOf('}');
    const responseData = JSON.parse(
      response.substring(start_index, end_index + 1)
    );

    const transactionData: { [key: string]: string } = {};

    for (const section of responseData.sections || []) {
      if (section.title === 'Transaction') {
        for (const item of section.data || []) {
          const header = item.title;
          const value = item.detail?.text;
          if (header && value) {
            transactionData[header] = value;
          }
        }
      }
    }
    return transactionData;
  }

  private async profileCash(
    websocket: WebSocket,
    sessionToken: string
  ): Promise<any> {
    const payload = { type: 'availableCash', token: sessionToken };
    websocket.send(`sub 1 ${JSON.stringify(payload)}`);

    const response = await new Promise<string>((res) => {
      websocket.onmessage = (event) => {
        res(event.data.toString());
      };
    });

    websocket.send(`unsub 1`);
    await new Promise((res) => {
      websocket.onmessage = () => {
        res(null);
      };
    });

    const start_index = response.indexOf('[');
    const end_index = response.lastIndexOf(']');
    const responseData = JSON.parse(
      response.substring(start_index, end_index + 1)
    );

    return responseData;
  }
}

@Injectable()
@SyncProviderDecorator()
export class TradeRepublicSyncProvider implements SyncProvider {
  id = 'trade-republic';
  name = 'Trade Republic';
  parameters: SyncProviderParameter[] = [
    {
      id: 'phoneNumber',
      label: 'Phone Number',
      type: 'text',
      required: true
    },
    {
      id: 'pin',
      label: 'PIN',
      type: 'password',
      required: true,
      manual: true, // This parameter is provided during manual sync
      protected: true
    }
  ];

  private tradeRepublicApiService: TradeRepublicApiService;

  constructor() {
    this.tradeRepublicApiService = new TradeRepublicApiService();
  }

  public async sync(
    userId: string,
    configuration: any,
    manualParameters: any,
    syncContext: SyncContext
  ): Promise<void> {
    const { phoneNumber } = configuration;
    const { pin } = manualParameters || { pin: null }; // Destructure with default

    if (!pin) {
      throw new Error('PIN is required for Trade Republic manual sync.');
    }

    try {
      const sessionToken = await this.tradeRepublicApiService.authenticate(
        phoneNumber,
        pin,
        syncContext
      );

      const data = await this.tradeRepublicApiService.fetchData(
        sessionToken,
        manualParameters
      );

      console.log(
        `Successfully synced data for user ${userId} from Trade Republic:`,
        data
      );
    } catch (error) {
      console.error(
        `Error syncing Trade Republic for user ${userId}:`,
        error.message
      );
      throw error; // Re-throw to be caught by AccountSyncService
    }

    return Promise.resolve();
  }
}
