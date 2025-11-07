import { CreatePlannedOrderDto } from '@ghostfolio/api/app/plan/create-planned-order.dto';
import { UpdatePlannedOrderDto } from '@ghostfolio/api/app/plan/update-planned-order.dto';
import { UserService } from '@ghostfolio/client/services/user/user.service';
import { ASSET_CLASS_MAPPING } from '@ghostfolio/common/config';
import { getDateFormatString } from '@ghostfolio/common/helper';
import {
  AssetClassSelectorOption,
  LookupItem
} from '@ghostfolio/common/interfaces';
import { hasPermission, permissions } from '@ghostfolio/common/permissions';
import { GfEntityLogoComponent } from '@ghostfolio/ui/entity-logo';
import { translate } from '@ghostfolio/ui/i18n';
import { GfSymbolAutocompleteComponent } from '@ghostfolio/ui/symbol-autocomplete';
import { GfTagsSelectorComponent } from '@ghostfolio/ui/tags-selector';
import { GfValueComponent } from '@ghostfolio/ui/value';

import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { IonIcon } from '@ionic/angular/standalone';
import { AssetClass, Tag, Type } from '@prisma/client';
import { isAfter, isToday } from 'date-fns';
import { addIcons } from 'ionicons';
import { calendarClearOutline, refreshOutline } from 'ionicons/icons';
import { EMPTY, Subject } from 'rxjs';
import { catchError, delay, takeUntil } from 'rxjs/operators';

import { DataService } from '../../../../services/data.service';
import { validateObjectForForm } from '../../../../util/form.util';
import { CreateOrUpdatePlannedActivityDialogParams } from './interfaces/interfaces';
import { PlannedActivityType } from './types/planned-activity-type.type';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'h-100' },
  imports: [
    GfEntityLogoComponent,
    GfSymbolAutocompleteComponent,
    GfTagsSelectorComponent,
    GfValueComponent,
    IonIcon,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    NgClass,
    ReactiveFormsModule
  ],
  selector: 'gf-create-or-update-planned-activity-dialog',
  styleUrls: ['./create-or-update-planned-activity-dialog.scss'],
  templateUrl: 'create-or-update-planned-activity-dialog.html'
})
export class GfCreateOrUpdatePlannedActivityDialogComponent
  implements OnDestroy
{
  public plannedActivityForm: FormGroup;

  public assetClassOptions: AssetClassSelectorOption[] = Object.keys(AssetClass)
    .map((id) => {
      return { id, label: translate(id) } as AssetClassSelectorOption;
    })
    .sort((a, b) => {
      return a.label.localeCompare(b.label);
    });

  public assetSubClassOptions: AssetClassSelectorOption[] = [];
  public currencies: string[] = [];
  public currencyOfAssetProfile: string;
  public currentMarketPrice = null;
  public defaultDateFormat: string;
  public defaultLookupItems: LookupItem[] = [];
  public hasPermissionToCreateOwnTag: boolean;
  public isLoading = false;
  public isToday = isToday;
  public mode: 'create' | 'update';
  public platforms: { id: string; name: string }[];
  public tagsAvailable: Tag[] = [];
  public total = 0;
  public typesTranslationMap = new Map<Type, string>();
  public Validators = Validators;

  private unsubscribeSubject = new Subject<void>();

  public constructor(
    private changeDetectorRef: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA)
    public data: CreateOrUpdatePlannedActivityDialogParams,
    private dataService: DataService,
    private dateAdapter: DateAdapter<any>,
    public dialogRef: MatDialogRef<GfCreateOrUpdatePlannedActivityDialogComponent>,
    private formBuilder: FormBuilder,
    @Inject(MAT_DATE_LOCALE) private locale: string,
    private userService: UserService
  ) {
    addIcons({ calendarClearOutline, refreshOutline });
  }

  public ngOnInit() {
    this.currencyOfAssetProfile =
      this.data.plannedActivity?.SymbolProfile?.currency;
    this.hasPermissionToCreateOwnTag =
      this.data.user?.settings?.isExperimentalFeatures &&
      hasPermission(this.data.user?.permissions, permissions.createOwnTag);
    this.locale = this.data.user?.settings?.locale;
    this.mode = this.data.plannedActivity?.id ? 'update' : 'create';

    this.dateAdapter.setLocale(this.locale);

    const { currencies, platforms } = this.dataService.fetchInfo();

    this.currencies = currencies;
    this.defaultDateFormat = getDateFormatString(this.locale);
    this.platforms = platforms;

    this.dataService
      .fetchPortfolioHoldings()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(({ holdings }) => {
        this.defaultLookupItems = holdings
          .filter(({ assetSubClass }) => {
            return !['CASH'].includes(assetSubClass);
          })
          .sort((a, b) => {
            return a.name?.localeCompare(b.name);
          })
          .map(
            ({
              assetClass,
              assetSubClass,
              currency,
              dataSource,
              name,
              symbol
            }) => {
              return {
                assetClass,
                assetSubClass,
                currency,
                dataSource,
                name,
                symbol,
                dataProviderInfo: {
                  isPremium: false
                }
              };
            }
          );

        this.changeDetectorRef.markForCheck();
      });

    this.tagsAvailable =
      this.data.user?.tags?.map((tag) => {
        return {
          ...tag,
          name: translate(tag.name)
        };
      }) ?? [];

    for (const type of Object.keys(PlannedActivityType)) {
      this.typesTranslationMap[PlannedActivityType[type]] = translate(
        PlannedActivityType[type]
      );
    }

    this.plannedActivityForm = this.formBuilder.group({
      accountId: [
        this.data.accounts.length === 1 &&
        !this.data.plannedActivity?.accountId &&
        this.mode === 'create'
          ? this.data.accounts[0].id
          : this.data.plannedActivity?.accountId,
        Validators.required
      ],
      assetClass: [this.data.plannedActivity?.SymbolProfile?.assetClass],
      assetSubClass: [this.data.plannedActivity?.SymbolProfile?.assetSubClass],
      comment: [this.data.plannedActivity?.comment],
      currency: [
        this.data.plannedActivity?.SymbolProfile?.currency,
        Validators.required
      ],
      currencyOfUnitPrice: [
        this.data.plannedActivity?.currency ??
          this.data.plannedActivity?.SymbolProfile?.currency,
        Validators.required
      ],
      dataSource: [
        this.data.plannedActivity?.SymbolProfile?.dataSource,
        Validators.required
      ],
      date: [this.data.plannedActivity?.date, Validators.required],
      endDate: [this.data.plannedActivity?.endDate, []],
      frequency: [this.data.plannedActivity?.frequency],
      fee: [this.data.plannedActivity?.fee, Validators.required],
      name: [
        this.data.plannedActivity?.SymbolProfile?.name,
        Validators.required
      ],
      quantity: [this.data.plannedActivity?.quantity, Validators.required],
      searchSymbol: [
        this.data.plannedActivity?.SymbolProfile
          ? {
              dataSource: this.data.plannedActivity?.SymbolProfile?.dataSource,
              symbol: this.data.plannedActivity?.SymbolProfile?.symbol
            }
          : null,
        Validators.required
      ],
      tags: [
        this.data.plannedActivity?.tags?.map(({ id, name }) => {
          return {
            id,
            name: translate(name)
          };
        })
      ],
      type: [undefined, Validators.required], // Set after value changes subscription
      unitPrice: [this.data.plannedActivity?.unitPrice, Validators.required],
      updateAccountBalance: [false]
    });

    this.plannedActivityForm.valueChanges
      .pipe(
        // Slightly delay until the more specific form control value changes have
        // completed
        delay(300),
        takeUntil(this.unsubscribeSubject)
      )
      .subscribe(async () => {
        if (
          ['BUY', 'FEE', 'VALUABLE'].includes(
            this.plannedActivityForm.get('type').value
          )
        ) {
          this.total =
            this.plannedActivityForm.get('quantity').value *
              this.plannedActivityForm.get('unitPrice').value +
            (this.plannedActivityForm.get('fee').value ?? 0);
        } else {
          this.total =
            this.plannedActivityForm.get('quantity').value *
              this.plannedActivityForm.get('unitPrice').value -
            (this.plannedActivityForm.get('fee').value ?? 0);
        }

        this.changeDetectorRef.markForCheck();
      });

    this.plannedActivityForm
      .get('accountId')
      .valueChanges.subscribe((accountId) => {
        const type = this.plannedActivityForm.get('type').value;

        if (['FEE', 'INTEREST', 'LIABILITY', 'VALUABLE'].includes(type)) {
          const currency =
            this.data.accounts.find(({ id }) => {
              return id === accountId;
            })?.currency ?? this.data.user.settings.baseCurrency;

          this.plannedActivityForm.get('currency').setValue(currency);
          this.plannedActivityForm
            .get('currencyOfUnitPrice')
            .setValue(currency);

          if (['FEE', 'INTEREST'].includes(type)) {
            if (this.plannedActivityForm.get('accountId').value) {
              this.plannedActivityForm.get('updateAccountBalance').enable();
            } else {
              this.plannedActivityForm.get('updateAccountBalance').disable();
              this.plannedActivityForm
                .get('updateAccountBalance')
                .setValue(false);
            }
          }
        }
      });

    this.plannedActivityForm
      .get('assetClass')
      .valueChanges.pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((assetClass) => {
        const assetSubClasses = ASSET_CLASS_MAPPING.get(assetClass) ?? [];

        this.assetSubClassOptions = assetSubClasses
          .map((assetSubClass) => {
            return {
              id: assetSubClass,
              label: translate(assetSubClass)
            };
          })
          .sort((a, b) => a.label.localeCompare(b.label));

        this.plannedActivityForm.get('assetSubClass').setValue(null);

        this.changeDetectorRef.markForCheck();
      });

    this.plannedActivityForm.get('date').valueChanges.subscribe(() => {
      if (isToday(this.plannedActivityForm.get('date').value)) {
        this.plannedActivityForm.get('updateAccountBalance').enable();
      } else {
        this.plannedActivityForm.get('updateAccountBalance').disable();
        this.plannedActivityForm.get('updateAccountBalance').setValue(false);
      }

      this.changeDetectorRef.markForCheck();
    });

    this.plannedActivityForm.get('searchSymbol').valueChanges.subscribe(() => {
      if (this.plannedActivityForm.get('searchSymbol').invalid) {
        this.data.plannedActivity.SymbolProfile = null;
      } else if (
        ['BUY', 'DIVIDEND', 'SELL'].includes(
          this.plannedActivityForm.get('type').value
        )
      ) {
        this.updateAssetProfile();
      }

      this.changeDetectorRef.markForCheck();
    });

    this.plannedActivityForm
      .get('tags')
      .valueChanges.subscribe((tags: Tag[]) => {
        const newTag = tags.find(({ id }) => {
          return id === undefined;
        });

        if (newTag && this.hasPermissionToCreateOwnTag) {
          this.dataService
            .postTag({ ...newTag, userId: this.data.user.id })
            .pipe(takeUntil(this.unsubscribeSubject))
            .subscribe((tag) => {
              this.plannedActivityForm.get('tags').setValue(
                tags.map((currentTag) => {
                  if (currentTag.id === undefined) {
                    return tag;
                  }

                  return currentTag;
                })
              );

              this.userService
                .get(true)
                .pipe(takeUntil(this.unsubscribeSubject))
                .subscribe();
            });
        }
      });

    this.plannedActivityForm
      .get('type')
      .valueChanges.pipe(takeUntil(this.unsubscribeSubject))
      .subscribe((type: PlannedActivityType) => {
        if (
          type === 'VALUABLE' ||
          (this.plannedActivityForm.get('dataSource').value === 'MANUAL' &&
            type === 'BUY')
        ) {
          this.plannedActivityForm
            .get('accountId')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('accountId').updateValueAndValidity();

          const currency =
            this.data.accounts.find(({ id }) => {
              return id === this.plannedActivityForm.get('accountId').value;
            })?.currency ?? this.data.user.settings.baseCurrency;

          this.plannedActivityForm.get('currency').setValue(currency);
          this.plannedActivityForm
            .get('currencyOfUnitPrice')
            .setValue(currency);

          this.plannedActivityForm
            .get('dataSource')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('dataSource').updateValueAndValidity();
          this.plannedActivityForm.get('fee').setValue(0);
          this.plannedActivityForm
            .get('name')
            .setValidators(Validators.required);
          this.plannedActivityForm.get('name').updateValueAndValidity();

          if (type === 'VALUABLE') {
            this.plannedActivityForm.get('quantity').setValue(1);
          }

          this.plannedActivityForm
            .get('searchSymbol')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('searchSymbol').updateValueAndValidity();
          this.plannedActivityForm.get('updateAccountBalance').disable();
          this.plannedActivityForm.get('updateAccountBalance').setValue(false);
        } else if (['FEE', 'INTEREST', 'LIABILITY'].includes(type)) {
          this.plannedActivityForm
            .get('accountId')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('accountId').updateValueAndValidity();

          const currency =
            this.data.accounts.find(({ id }) => {
              return id === this.plannedActivityForm.get('accountId').value;
            })?.currency ?? this.data.user.settings.baseCurrency;

          this.plannedActivityForm.get('currency').setValue(currency);
          this.plannedActivityForm
            .get('currencyOfUnitPrice')
            .setValue(currency);

          this.plannedActivityForm
            .get('dataSource')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('dataSource').updateValueAndValidity();

          if (['INTEREST', 'LIABILITY'].includes(type)) {
            this.plannedActivityForm.get('fee').setValue(0);
          }

          this.plannedActivityForm
            .get('name')
            .setValidators(Validators.required);
          this.plannedActivityForm.get('name').updateValueAndValidity();

          if (type === 'FEE') {
            this.plannedActivityForm.get('quantity').setValue(0);
          } else if (['INTEREST', 'LIABILITY'].includes(type)) {
            this.plannedActivityForm.get('quantity').setValue(1);
          }

          this.plannedActivityForm
            .get('searchSymbol')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('searchSymbol').updateValueAndValidity();

          if (type === 'FEE') {
            this.plannedActivityForm.get('unitPrice').setValue(0);
          }

          if (
            ['FEE', 'INTEREST'].includes(type) &&
            this.plannedActivityForm.get('accountId').value
          ) {
            this.plannedActivityForm.get('updateAccountBalance').enable();
          } else {
            this.plannedActivityForm.get('updateAccountBalance').disable();
            this.plannedActivityForm
              .get('updateAccountBalance')
              .setValue(false);
          }
        } else {
          this.plannedActivityForm
            .get('accountId')
            .setValidators(Validators.required);
          this.plannedActivityForm.get('accountId').updateValueAndValidity();
          this.plannedActivityForm
            .get('dataSource')
            .setValidators(Validators.required);
          this.plannedActivityForm.get('dataSource').updateValueAndValidity();
          this.plannedActivityForm
            .get('name')
            .removeValidators(Validators.required);
          this.plannedActivityForm.get('name').updateValueAndValidity();
          this.plannedActivityForm
            .get('searchSymbol')
            .setValidators(Validators.required);
          this.plannedActivityForm.get('searchSymbol').updateValueAndValidity();
          this.plannedActivityForm.get('updateAccountBalance').enable();
        }

        this.changeDetectorRef.markForCheck();
      });

    this.plannedActivityForm
      .get('type')
      .setValue(this.data.plannedActivity?.type);

    if (this.data.plannedActivity?.id) {
      this.plannedActivityForm.get('searchSymbol').disable();
      this.plannedActivityForm.get('type').disable();
    }

    if (this.data.plannedActivity?.SymbolProfile?.symbol) {
      this.dataService
        .fetchSymbolItem({
          dataSource: this.data.plannedActivity?.SymbolProfile?.dataSource,
          symbol: this.data.plannedActivity?.SymbolProfile?.symbol
        })
        .pipe(takeUntil(this.unsubscribeSubject))
        .subscribe(({ marketPrice }) => {
          this.currentMarketPrice = marketPrice;

          this.changeDetectorRef.markForCheck();
        });
    }
  }

  public applyCurrentMarketPrice() {
    this.plannedActivityForm.patchValue({
      currencyOfUnitPrice: this.plannedActivityForm.get('currency').value,
      unitPrice: this.currentMarketPrice
    });
  }

  public dateFilter(aDate: Date) {
    if (!aDate) {
      return true;
    }

    return isAfter(aDate, new Date(0));
  }

  public endDateFilter(aDate: Date) {
    if (!aDate) {
      return true;
    }

    return isAfter(aDate, new Date(0));
    // TODO return isAfter(aDate, this.plannedActivityForm.get('endDate').value ?? new Date(0));
  }

  public onCancel() {
    this.dialogRef.close();
  }

  public async onSubmit() {
    const plannedActivity: CreatePlannedOrderDto | UpdatePlannedOrderDto = {
      accountId: this.plannedActivityForm.get('accountId').value,
      assetClass: this.plannedActivityForm.get('assetClass').value,
      assetSubClass: this.plannedActivityForm.get('assetSubClass').value,
      comment: this.plannedActivityForm.get('comment').value || null,
      currency: this.plannedActivityForm.get('currency').value,
      customCurrency: this.plannedActivityForm.get('currencyOfUnitPrice').value,
      date: this.plannedActivityForm.get('date').value,
      endDate: this.plannedActivityForm.get('endDate').value,
      frequency: this.plannedActivityForm.get('frequency').value,
      dataSource:
        this.plannedActivityForm.get('type').value === 'VALUABLE'
          ? 'MANUAL'
          : this.plannedActivityForm.get('dataSource').value,
      fee: this.plannedActivityForm.get('fee').value,
      quantity: this.plannedActivityForm.get('quantity').value,
      symbol:
        (['FEE', 'INTEREST', 'LIABILITY', 'VALUABLE'].includes(
          this.plannedActivityForm.get('type').value
        )
          ? undefined
          : this.plannedActivityForm.get('searchSymbol')?.value?.symbol) ??
        this.plannedActivityForm.get('name')?.value,
      tags: this.plannedActivityForm.get('tags').value?.map(({ id }) => {
        return id;
      }),
      type:
        this.plannedActivityForm.get('type').value === 'VALUABLE'
          ? 'BUY'
          : this.plannedActivityForm.get('type').value,
      unitPrice: this.plannedActivityForm.get('unitPrice').value
    };

    try {
      if (this.mode === 'create') {
        plannedActivity.planId = this.data.plannedActivity.planId;

        plannedActivity.updateAccountBalance = this.plannedActivityForm.get(
          'updateAccountBalance'
        ).value;

        await validateObjectForForm({
          classDto: CreatePlannedOrderDto,
          form: this.plannedActivityForm,
          ignoreFields: ['dataSource', 'date', 'endDate'],
          object: plannedActivity
        });

        this.dialogRef.close(plannedActivity);
      } else {
        (plannedActivity as UpdatePlannedOrderDto).id =
          this.data.plannedActivity?.id;

        await validateObjectForForm({
          classDto: UpdatePlannedOrderDto,
          form: this.plannedActivityForm,
          ignoreFields: ['dataSource', 'date', 'endDate'],
          object: plannedActivity as UpdatePlannedOrderDto
        });

        this.dialogRef.close(plannedActivity as UpdatePlannedOrderDto);
      }
    } catch (error) {
      console.error(error);
    }
  }

  public ngOnDestroy() {
    this.unsubscribeSubject.next();
    this.unsubscribeSubject.complete();
  }

  private updateAssetProfile() {
    this.isLoading = true;
    this.changeDetectorRef.markForCheck();

    this.dataService
      .fetchSymbolItem({
        dataSource:
          this.plannedActivityForm.get('searchSymbol').value.dataSource,
        symbol: this.plannedActivityForm.get('searchSymbol').value.symbol
      })
      .pipe(
        catchError(() => {
          this.data.plannedActivity.SymbolProfile = null;

          this.isLoading = false;

          this.changeDetectorRef.markForCheck();

          return EMPTY;
        }),
        takeUntil(this.unsubscribeSubject)
      )
      .subscribe(({ currency, dataSource, marketPrice }) => {
        if (this.mode === 'create') {
          this.plannedActivityForm.get('currency').setValue(currency);
          this.plannedActivityForm
            .get('currencyOfUnitPrice')
            .setValue(currency);
          this.plannedActivityForm.get('dataSource').setValue(dataSource);
        }

        this.currencyOfAssetProfile = currency;
        this.currentMarketPrice = marketPrice;

        this.isLoading = false;

        this.changeDetectorRef.markForCheck();
      });
  }
}
