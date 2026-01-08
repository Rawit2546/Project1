import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Using tempalte driven for simplicity or usually reactive is better but let's stick to what's easiest to verify quickly. Actually let's use FormsModule it's fine.
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <h2 class="text-2xl font-bold text-slate-800">ตั้งค่าบัญชี</h2>
      
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 class="text-lg font-semibold text-slate-700 mb-4 border-b pb-2">ข้อมูลส่วนตัว</h3>
        
        <form (ngSubmit)="onSubmit()" #settingsForm="ngForm" class="space-y-4">
          
          <div *ngIf="successMessage" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
            {{ successMessage }}
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label>
            <input type="text" [(ngModel)]="user.name" name="name" 
                   class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                   required>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">อีเมล</label>
            <input type="email" [(ngModel)]="user.email" name="email" 
                   class="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed"
                   readonly>
            <p class="text-xs text-slate-500 mt-1">ไม่สามารถเปลี่ยนอีเมลได้โดยตรง</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">รหัสผ่านใหม่</label>
            <input type="password" [(ngModel)]="user.password" name="password" 
                   class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                   placeholder="เว้นว่างไว้หากไม่ต้องการเปลี่ยนรหัสผ่าน">
          </div>
          
          <h3 class="text-lg font-semibold text-slate-700 mb-4 border-b pb-2 mt-8">ข้อมูลกิจการ/บริษัท</h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">ชื่อกิจการ/บริษัท</label>
                 <input type="text" [(ngModel)]="businessProfile.name" name="businessName" class="input-field" placeholder="ชื่อบริษัท...">
            </div>
             <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">เลขประจำตัวผู้เสียภาษี</label>
                 <input type="text" [(ngModel)]="businessProfile.taxId" name="businessTaxId" class="input-field" placeholder="เลขผู้เสียภาษี 13 หลัก">
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">ที่อยู่กิจการ</label>
            <textarea [(ngModel)]="businessProfile.address" name="businessAddress" rows="3" class="input-field" placeholder="ที่อยู่..."></textarea>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                 <input type="text" [(ngModel)]="businessProfile.phone" name="businessPhone" class="input-field" placeholder="02-xxx-xxxx">
             </div>
             <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">อีเมลติดต่อ</label>
                 <input type="email" [(ngModel)]="businessProfile.email" name="businessEmail" class="input-field" placeholder="contact@company.com">
             </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">URL โลโก้บริษัท (Optional)</label>
            <input type="text" [(ngModel)]="businessProfile.logoUrl" name="businessLogo" class="input-field" placeholder="https://example.com/logo.png">
            <p class="text-xs text-slate-500 mt-1">ใส่ลิงก์รูปภาพ หรืออัปโหลดไปที่เว็บฝากรูปแล้วนำลิงก์มาวาง</p>
          </div>

          <div class="pt-4 flex justify-end">
            <button type="submit" 
                    [disabled]="!settingsForm.form.valid"
                    class="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-6 rounded-lg transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
              บันทึกการเปลี่ยนแปลง
            </button>
          </div>

        </form>
      </div>
    </div>
  `
})
export class SettingsComponent {
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  user: any = {
    name: '',
    email: '',
    password: ''
  };

  businessProfile = {
    name: '',
    address: '',
    taxId: '',
    phone: '',
    email: '',
    logoUrl: ''
  };

  successMessage = '';

  constructor() {
    const currentUser = this.authService.getUser();
    if (currentUser) {
      this.user = { ...currentUser };
    }

    this.dataService.getBusinessProfile().subscribe(profile => {
      if (profile) {
        this.businessProfile = { ...profile };
      }
    });
  }

  onSubmit() {
    if (this.authService.updateProfile(this.user)) {
      this.dataService.updateBusinessProfile(this.businessProfile);
      this.successMessage = 'บันทึกข้อมูลสำเร็จ!';
      setTimeout(() => this.successMessage = '', 3000);
    } else {
      console.error('Failed to update profile');
    }
  }
}
