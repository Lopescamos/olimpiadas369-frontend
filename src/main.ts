import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { environment } from './environments/environment';

// El backend gratuito se duerme tras 15 minutos sin uso y tarda hasta un minuto en despertar.
// Se le avisa apenas se abre la web, mientras la persona escribe su contraseña; la respuesta no importa.
fetch(`${environment.apiBaseUrl}/actuator/health`, { mode: 'no-cors', cache: 'no-store' }).catch(() => undefined);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
