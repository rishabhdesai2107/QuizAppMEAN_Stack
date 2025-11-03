import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ProductService } from '../../services/product.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatDividerModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: any[] = [];
  isLoading = false;
  isEmpty = false;
  expandedId: string | null = null;
  cartCount = 0;

  // MUST match CartComponent
  private cartKey = 'shopping_cart';

  constructor(
    private productService: ProductService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.loadProducts();
    this.updateCartCount();

    // Listen for cart updates from Cart page or other tabs
    window.addEventListener('storage', this.onStorageChange);
    window.addEventListener('cartUpdated', this.updateCartCount.bind(this));
  }

  ngOnDestroy() {
    window.removeEventListener('storage', this.onStorageChange);
    window.removeEventListener('cartUpdated', this.updateCartCount.bind(this));
  }

  // Handle cross-tab sync
  private onStorageChange = (e: StorageEvent) => {
    if (e.key === this.cartKey) {
      this.updateCartCount();
    }
  };

  loadProducts() {
    this.isLoading = true;
    this.productService.getAll().subscribe({
      next: (res) => {
        this.products = res;
        this.isEmpty = res.length === 0;
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load products.', 'OK', { duration: 4000 });
        this.isLoading = false;
      }
    });
  }

  toggleDetails(id: string) {
    this.expandedId = this.expandedId === id ? null : id;
  }

  addToCart(product: any) {
    const cart: CartItem[] = JSON.parse(localStorage.getItem(this.cartKey) || '[]');
    const existing = cart.find(item => item.productId === product._id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: 1
      });
    }

    localStorage.setItem(this.cartKey, JSON.stringify(cart));
    this.updateCartCount();

    // Notify Cart page and other tabs
    window.dispatchEvent(new Event('cartUpdated'));

    this.snackBar.open(`"${product.name}" added to cart!`, 'View Cart', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['success-snack']
    }).onAction().subscribe(() => {
      // Optional: navigate to cart
      // this.router.navigate(['/cart']);
    });
  }

  updateCartCount() {
    const cart: CartItem[] = JSON.parse(localStorage.getItem(this.cartKey) || '[]');
    this.cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  delete(id: string) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { message: 'Delete this product?' }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.delete(id).subscribe({
          next: () => {
            this.products = this.products.filter(p => p._id !== id);
            this.snackBar.open('Product deleted!', 'OK', { duration: 3000 });
            if (this.expandedId === id) this.expandedId = null;
          },
          error: () => {
            this.snackBar.open('Delete failed.', 'OK', { duration: 3000 });
          }
        });
      }
    });
  }
}

// test