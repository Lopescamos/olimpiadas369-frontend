export enum Rol {
  Tutor = 'TUTOR',
  Admin = 'ADMIN',
}

export const ROL_LABEL: Record<Rol, string> = {
  [Rol.Tutor]: 'Tutor',
  [Rol.Admin]: 'Administrador',
};
