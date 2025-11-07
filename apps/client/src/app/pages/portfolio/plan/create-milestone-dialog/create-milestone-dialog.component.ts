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
import { Milestone } from '@prisma/client';

@Component({
  selector: 'gf-create-milestone-dialog',
  templateUrl: './create-milestone-dialog.component.html',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
    MatDialogClose,
    MatDialogActions,
    MatDialogTitle,
    MatDialogContent,
    MatInput,
    MatButton,
    IonIcon,
    MatDatepickerToggleIcon,
    MatSuffix
  ],
  styleUrls: ['./create-milestone-dialog.component.scss']
})
export class CreateMilestoneDialogComponent implements OnInit {
  public form: FormGroup;

  public constructor(
    public dialogRef: MatDialogRef<CreateMilestoneDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { milestone?: Milestone },
    private formBuilder: FormBuilder
  ) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      name: ['', [Validators.required]],
      date: ['', [Validators.required]],
      icon: ['']
    });

    if (this.data?.milestone) {
      this.form.patchValue({
        name: this.data.milestone.name,
        date: this.data.milestone.date,
        icon: this.data.milestone.icon
      });
    }
  }

  public onCancel(): void {
    this.dialogRef.close();
  }
}
