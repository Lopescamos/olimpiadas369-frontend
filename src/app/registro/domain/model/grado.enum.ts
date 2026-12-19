import { Nivel } from './nivel.enum';

export const GRADOS_POR_NIVEL: Record<Nivel, { value: string; label: string }[]> = {
  [Nivel.Inicial]: [
    { value: 'INICIAL_3', label: '3 años' },
    { value: 'INICIAL_4', label: '4 años' },
    { value: 'INICIAL_5', label: '5 años' },
  ],
  [Nivel.Primaria]: [
    { value: 'PRIMARIA_1', label: '1° Primaria' },
    { value: 'PRIMARIA_2', label: '2° Primaria' },
    { value: 'PRIMARIA_3', label: '3° Primaria' },
    { value: 'PRIMARIA_4', label: '4° Primaria' },
    { value: 'PRIMARIA_5', label: '5° Primaria' },
    { value: 'PRIMARIA_6', label: '6° Primaria' },
  ],
  [Nivel.Secundaria]: [
    { value: 'SECUNDARIA_1', label: '1° Secundaria' },
    { value: 'SECUNDARIA_2', label: '2° Secundaria' },
    { value: 'SECUNDARIA_3', label: '3° Secundaria' },
    { value: 'SECUNDARIA_4', label: '4° Secundaria' },
    { value: 'SECUNDARIA_5', label: '5° Secundaria' },
  ],
};
