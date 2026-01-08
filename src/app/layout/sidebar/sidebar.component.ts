import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Sidebar Navigation -->
    <aside class="sidebar">
      <div class="logo">
        <h2>Quotation System</h2>
      </div>
      
      <nav class="nav-menu">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          ภาพรวม
        </a>
        <a routerLink="/calendar" routerLinkActive="active" class="nav-item">
          ปฏิทิน (Calendar)
        </a>
        <a routerLink="/quotation" routerLinkActive="active" class="nav-item">
          ใบเสนอราคา
        </a>
        <a routerLink="/purchase-order" routerLinkActive="active" class="nav-item">
          ใบสั่งซื้อ
        </a>
        <a routerLink="/company" routerLinkActive="active" class="nav-item">
          บริษัท
        </a>
      </nav>

      <div class="user-profile">
        <button (click)="logout()">ออกจากระบบ</button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      background: #1e3c72;
      color: white;
      display: flex;
      flex-direction: column;
      height: 100%;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
    }
    
    .logo {
      padding: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      
      h2 {
        font-size: 18px;
        margin: 0;
        font-weight: 600;
      }
    }

    .nav-menu {
      padding: 24px 0;
      flex: 1;
      overflow-y: auto;
    }

    .nav-item {
      display: block;
      padding: 12px 24px;
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      transition: all 0.2s;
      border-left: 4px solid transparent;

      &:hover {
        background: rgba(255,255,255,0.05);
        color: white;
      }

      &.active {
        background: rgba(255,255,255,0.1);
        color: white;
        border-left-color: #4facfe;
      }
    }

    .user-profile {
      padding: 24px;
      border-top: 1px solid rgba(255,255,255,0.1);

      button {
        width: 100%;
        padding: 10px;
        background: rgba(255,255,255,0.1);
        border: none;
        color: white;
        border-radius: 6px;
        cursor: pointer;
        transition: background 0.2s;

        &:hover {
          background: rgba(255,255,255,0.2);
        }
      }
    }
  `]
})
export class SidebarComponent {
  constructor(private authService: AuthService) { }

  logout() {
    this.authService.logout();
  }
}
