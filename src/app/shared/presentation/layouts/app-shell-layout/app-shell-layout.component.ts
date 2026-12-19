import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthenticationApi } from '../../../../iam/infrastructure/authentication-api/authentication-api';
import { CurrentUserService } from '../../../../iam/presentation/current-user.service';

@Component({
  selector: 'app-app-shell-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  templateUrl: './app-shell-layout.component.html',
  styleUrls: ['./app-shell-layout.component.css'],
})
export class AppShellLayoutComponent {
  private readonly auth = inject(AuthenticationApi);
  private readonly router = inject(Router);
  readonly currentUser = inject(CurrentUserService);

  readonly opened = signal(true);

  toggle(): void {
    this.opened.update((v) => !v);
  }

  logout(): void {
    this.auth.clearToken();
    this.currentUser.clear();
    this.router.navigateByUrl('/login');
  }
}
