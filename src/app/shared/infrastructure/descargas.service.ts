import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DescargasService {
  guardar(contenido: Blob, nombre: string): void {
    const url = URL.createObjectURL(contenido);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    // Se libera después, para no cortar la descarga que acaba de empezar.
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
