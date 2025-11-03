import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav style="background: #3f51b5; padding: 1rem; color: white; display: flex; gap: 1rem;">
      <a routerLink="/products" style="color: white; text-decoration: none;">Products</a>
      <a routerLink="/login" *ngIf="!auth.isLoggedIn()" style="color: white; text-decoration: none;">Login</a>
      <a routerLink="/register" *ngIf="!auth.isLoggedIn()" style="color: white; text-decoration: none;">Register</a>
      <button (click)="logout()" *ngIf="auth.isLoggedIn()" style="color: white; background: none; border: none; cursor: pointer;">Logout</button>
    </nav>
    <router-outlet></router-outlet>
  `
})
export class AppComponent {
  constructor(public auth: AuthService) {}

  logout() {
    this.auth.logout();
  }
}
