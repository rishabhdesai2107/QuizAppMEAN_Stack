import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit, OnDestroy {
  cart: CartItem[] = [];
  totalItems = 0;
  totalPrice = 0;
  tax = 0;
  grandTotal = 0;

  // MUST MATCH EXACTLY with ProductListComponent
  private cartKey = 'shopping_cart';

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.loadCart();
    // Listen for storage changes (e.g., from other tabs or components)
    window.addEventListener('storage', this.onStorageChange);
  }

  ngOnDestroy() {
    window.removeEventListener('storage', this.onStorageChange);
  }

  private onStorageChange = (e: StorageEvent) => {
    if (e.key === this.cartKey) {
      this.loadCart();
    }
  };

  loadCart() {
    const data = localStorage.getItem(this.cartKey);
    this.cart = data ? JSON.parse(data) : [];
    this.calculateTotals();
  }

  calculateTotals() {
    this.totalItems = this.cart.reduce((sum, i) => sum + i.quantity, 0);
    this.totalPrice = this.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    this.tax = Math.round(this.totalPrice * 0.18);
    this.grandTotal = this.totalPrice + this.tax;
  }

  updateQuantity(item: CartItem, change: number) {
    const newQty = item.quantity + change;
    if (newQty < 1) return;

    item.quantity = newQty;
    this.saveCart();
    this.snackBar.open(`Quantity: ${newQty}`, 'OK', { duration: 1500 });
  }

  remove(productId: string) {
    this.cart = this.cart.filter(i => i.productId !== productId);
    this.saveCart();
    this.snackBar.open('Removed from cart', 'OK', { duration: 2000 });
  }

  private saveCart() {
    localStorage.setItem(this.cartKey, JSON.stringify(this.cart));
    this.calculateTotals();
    // Trigger update in ProductList badge
    window.dispatchEvent(new Event('cartUpdated'));
  }

  checkout() {
    this.snackBar.open('Checkout in progress...', 'OK', { duration: 3000 });
  }
}