# Estado — Bounded Context: Identidad y acceso (`iam`)

**Estado global:** implementado (4 capas) en `feature/identidad`. Actualizado 2026-12-19.

## Alcance

Inicio de sesión, invitación de usuarios, activación y desactivación, y asignación a sedes.

## Lo que ya existe

- `domain/`: `Usuario`, `Sesion`, `Rol`, `EstadoUsuario`.
- `application/`: `SesionStore`, `UsuariosStore`, `InvitarUsuarioUseCase`.
- `infrastructure/`: `AuthenticationApi`, `UsuariosApi`, `TokenStorage`, interceptor del token.
- `presentation/`: login, lista e invitación de usuarios, diálogos y guards.
- **Tests:** `SesionStore` (4) e `InvitarUsuarioUseCase` (4).

## Lo que estaba mal y se corrigió

| Antes | Contrato real |
|---|---|
| `/authentication/login` con `clave` | `/auth/login` con `password` |
| Esperaba id, nombre y rol en la respuesta del login | Solo llega el token: id, correo y rol se leen del JWT, y el nombre de `GET /usuarios/{id}` |
| `nombre`, `sedeIds` en el usuario | `nombreCompleto`; las sedes del usuario no llegan |
| `sedeId` dentro de la invitación | Segunda llamada: `POST /usuarios/{id}/sedes` |
| `/activar`, `/asignar-sede` | `/reactivar`, `/sedes` |
| Faltaba la capa `application` | Agregada |
| El token se enviaba a cualquier servidor | Solo a nuestra API |

## Correo que ya tiene cuenta

Al invitar un correo repetido, la web ofrece reactivar esa cuenta y asignarla a la sede elegida
(`ReincorporarUsuarioUseCase`, US-02). Tests: `UsuariosStore` (3).

## Depende del backend

- [ ] Invitado en sitio, sin correo (`POST /usuarios/invitado-en-sitio`, RF-04).
- [ ] Historial de sedes por colaborador (RF-10). Por eso la lista no muestra las sedes de cada uno.
- [ ] Renovar la sesión: vence a los 60 minutos y hay que volver a entrar.
- [ ] Desactivar a alguien o cambiarle el rol no afecta al token que ya tiene (ADR-011).
