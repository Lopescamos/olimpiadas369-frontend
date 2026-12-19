export enum Nivel {
  Inicial = 'INICIAL',
  Primaria = 'PRIMARIA',
  Secundaria = 'SECUNDARIA',
}

export const NIVEL_LABEL: Record<Nivel, string> = {
  [Nivel.Inicial]: 'Inicial',
  [Nivel.Primaria]: 'Primaria',
  [Nivel.Secundaria]: 'Secundaria',
};
