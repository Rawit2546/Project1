import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Company } from '../../core/models/models';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-slate-900">รายชื่อลูกค้า/บริษัท</h1>
        <button *ngIf="!showForm" (click)="openForm()" class="btn-primary">
          + เพิ่มข้อมูลใหม่
        </button>
      </div>

      <!-- List View -->
      <div *ngIf="!showForm" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let company of companies$ | async" class="card hover:shadow-md transition-shadow cursor-pointer" (click)="editCompany(company)">
          <div class="flex items-start justify-between">
            <div>
              <h3 class="font-semibold text-lg text-slate-900">{{ company.name }}</h3>
              <p class="text-sm text-slate-500">{{ company.email }}</p>
            </div>
            <span class="p-2 bg-slate-100 rounded-lg text-slate-600">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
               </svg>
            </span>
          </div>
          <div class="mt-4 space-y-2 text-sm text-slate-600">
            <div class="flex items-center">
              <span class="w-20 font-medium">เบอร์โทรศัพท์:</span>
              <span>{{ company.phone }}</span>
            </div>
            <div class="flex items-center">
              <span class="w-20 font-medium">เลขผู้เสียภาษี:</span>
              <span>{{ company.taxId }}</span>
            </div>
            <div class="flex items-start">
               <span class="w-20 font-medium flex-shrink-0">ที่อยู่:</span>
               <span>{{ company.address }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Form View -->
      <div *ngIf="showForm" class="max-w-2xl mx-auto card">
        <h2 class="text-xl font-bold mb-6">{{ isEditing ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มข้อมูลใหม่' }}</h2>
        <form [formGroup]="companyForm" (ngSubmit)="onSubmit()">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">ชื่อบริษัท/ลูกค้า</label>
              <input type="text" formControlName="name" class="input-field" placeholder="ระบุชื่อบริษัท">
            </div>
            
            <div class="grid grid-cols-2 gap-4">
               <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">อีเมล</label>
                 <input type="email" formControlName="email" class="input-field" placeholder="contact@example.com">
               </div>
               <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                 <input type="text" formControlName="phone" class="input-field" placeholder="ระบุเบอร์โทรศัพท์">
               </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
               <div>
                 <label class="block text-sm font-medium text-slate-700 mb-1">เลขผู้เสียภาษี</label>
                 <input type="text" formControlName="taxId" class="input-field" placeholder="เลขประจำตัวผู้เสียภาษี">
               </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">ที่อยู่</label>
              <textarea formControlName="address" rows="3" class="input-field" placeholder="ระบุที่อยู่ครบถ้วน..."></textarea>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 mt-8">
            <button type="button" (click)="cancel()" class="btn-secondary">ยกเลิก</button>
            <button type="submit" [disabled]="companyForm.invalid" class="btn-primary">
              {{ isEditing ? 'บันทึกข้อมูล' : 'บันทึกข้อมูล' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class CompanyComponent implements OnInit {
  companies$;
  companyForm: FormGroup;
  showForm = false;
  isEditing = false;
  editingId: string | null = null;

  constructor(
    private dataService: DataService,
    private fb: FormBuilder
  ) {
    this.companies$ = this.dataService.getCompanies();
    this.companyForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      taxId: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  ngOnInit(): void { }

  openForm() {
    this.showForm = true;
    this.isEditing = false;
    this.companyForm.reset();
  }

  editCompany(company: Company) {
    this.showForm = true;
    this.isEditing = true;
    this.editingId = company.id;
    this.companyForm.patchValue(company);
  }

  cancel() {
    this.showForm = false;
    this.companyForm.reset();
  }

  onSubmit() {
    if (this.companyForm.valid) {
      const companyData = this.companyForm.value;
      if (this.isEditing && this.editingId) {
        this.dataService.updateCompany({ ...companyData, id: this.editingId });
      } else {
        this.dataService.addCompany(companyData);
      }
      this.cancel();
    }
  }
}
