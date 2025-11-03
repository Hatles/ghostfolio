import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {
  MatError,
  MatFormField,
  MatInput,
  MatLabel
} from '@angular/material/input';

@Component({
  selector: 'gf-manual-sync-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormField,
    MatButton,
    MatError,
    MatInput,
    MatLabel,
    MatDialogContent,
    MatDialogActions,
    MatDialogTitle
  ],
  templateUrl: './manual-sync-modal.component.html',
  styleUrls: ['./manual-sync-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualSyncModalComponent {
  title?: string;
  parameters: SyncProviderParameter[] = [];

  form: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private dialogRef: MatDialogRef<ManualSyncModalComponent>,
    @Inject(MAT_DIALOG_DATA)
    private data: { title?: string; parameters: SyncProviderParameter[] }
  ) {
    this.form = this.formBuilder.group({});

    this.parameters = this.data.parameters;
    this.title = this.data.title;

    for (const parameter of this.parameters) {
      const validators: ValidatorFn[] = [];

      if (parameter.required) {
        validators.push(Validators.required);
      }

      this.form.addControl(
        parameter.id.toString(),
        new FormControl(null, { validators: validators })
      );
    }
  }

  onSubmit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }

  protected onClickCancel() {
    this.dialogRef.close();
  }
}
