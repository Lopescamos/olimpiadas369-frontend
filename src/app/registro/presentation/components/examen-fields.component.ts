import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Curso, CURSO_LABEL, CURSOS } from '../../domain/model/curso.enum';
import { Grado, GRADO_LABEL, GRADOS_POR_NIVEL } from '../../domain/model/grado.enum';
import { Nivel, NIVEL_LABEL } from '../../domain/model/nivel.enum';

export type ExamenForm = FormGroup<{
  curso: FormControl<Curso>;
  nivel: FormControl<Nivel>;
  grado: FormControl<Grado | null>;
}>;

/** Selectores de curso, nivel y grado. Al cambiar el nivel se vacía el grado. */
@Component({
  selector: 'app-examen-fields',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  template: `
    <ng-container [formGroup]="form()">
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Curso</mat-label>
        <mat-select formControlName="curso">
          @for (c of cursos; track c) {
            <mat-option [value]="c">{{ CURSO_LABEL[c] }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Nivel</mat-label>
        <mat-select formControlName="nivel" (selectionChange)="form().controls.grado.reset()">
          @for (n of niveles(); track n) {
            <mat-option [value]="n">{{ NIVEL_LABEL[n] }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Grado</mat-label>
        <mat-select formControlName="grado">
          @for (g of GRADOS_POR_NIVEL[form().controls.nivel.value]; track g) {
            <mat-option [value]="g">{{ GRADO_LABEL[g] }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </ng-container>
  `,
  styles: `
    :host { display: contents; }
  `,
})
export class ExamenFieldsComponent {
  readonly form = input.required<ExamenForm>();
  readonly niveles = input<Nivel[]>(Object.values(Nivel));

  readonly cursos = CURSOS;
  readonly CURSO_LABEL = CURSO_LABEL;
  readonly NIVEL_LABEL = NIVEL_LABEL;
  readonly GRADO_LABEL = GRADO_LABEL;
  readonly GRADOS_POR_NIVEL = GRADOS_POR_NIVEL;
}
