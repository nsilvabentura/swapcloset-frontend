import { Directive, Input } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator, ValidatorFn } from '@angular/forms';

// 1. La función de validación
export function edadMinimaValidator(edadMinima: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const fechaNacimiento = new Date(control.value);
    const hoy = new Date();
    let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
    const mes = hoy.getMonth() - fechaNacimiento.getMonth();

    if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
      edad--;
    }

    return edad < edadMinima ? { edadMinima: { requiredAge: edadMinima, actualAge: edad } } : null;
  };
}

// 2. La directiva exportada para usarla en el HTML (esta es la que te falta)
@Directive({
  selector: '[appEdadMinima]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: EdadMinimaDirective,
      multi: true
    }
  ],
  standalone: true
})
export class EdadMinimaDirective implements Validator {
  @Input('appEdadMinima') edadRequerida: string = '16';

  validate(control: AbstractControl): ValidationErrors | null {
    const edad = parseInt(this.edadRequerida, 10);
    return edadMinimaValidator(edad)(control);
  }
}