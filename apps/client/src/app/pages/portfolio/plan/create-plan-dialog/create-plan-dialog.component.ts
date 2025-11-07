import { Component, Inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerToggle,
  MatDatepickerToggleIcon
} from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {
  MatFormField,
  MatInput,
  MatLabel,
  MatSuffix
} from '@angular/material/input';
import { IonIcon } from '@ionic/angular/standalone';
import { Plan } from '@prisma/client';

@Component({
  selector: 'gf-create-plan-dialog',
  templateUrl: './create-plan-dialog.component.html',
  imports: [
    ReactiveFormsModule,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatDialogClose,
    MatButton,
    MatButton,
    MatInput,
    MatFormField,
    MatLabel,
    IonIcon,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepickerToggleIcon,
    MatSuffix
  ],
  styleUrls: ['./create-plan-dialog.component.scss']
})
export class CreatePlanDialogComponent implements OnInit {
  public form: FormGroup;

  public constructor(
    public dialogRef: MatDialogRef<CreatePlanDialogComponent>,
    private formBuilder: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: { plan?: Plan }
  ) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      name: ['', [Validators.required]],
      startDate: [new Date(), [Validators.required]]
    });

    if (this.data?.plan) {
      this.form.patchValue({ name: this.data.plan.name });
    }
  }

  public onCancel(): void {
    this.dialogRef.close();
  }
}
