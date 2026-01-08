
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="p-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
           <h1 class="text-2xl font-bold text-slate-800">สินค้าและบริการ</h1>
           <p class="text-slate-500 text-sm mt-1">จัดการรายการสินค้า ราคา และรายละเอียดต่างๆ</p>
        </div>
        <button *ngIf="!showForm" (click)="openForm()" class="btn-primary shadow-lg shadow-primary-500/30 flex items-center gap-2 px-5 py-2.5">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          เพิ่มสินค้าใหม่
        </button>
      </div>

      <!-- List View -->
      <div *ngIf="!showForm">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          
          <!-- Product Card -->
          <div *ngFor="let product of products$ | async" 
               class="group bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
             
             <!-- Card Header / Visual -->
             <div class="h-32 bg-slate-50 flex items-center justify-center relative border-b border-slate-100 group-hover:bg-primary-50 transition-colors duration-300">
                <div class="bg-white p-3 rounded-full shadow-sm text-slate-300 group-hover:text-primary-500 group-hover:scale-110 transition-all duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                </div>
                <!-- SKU Badge -->
                <div *ngIf="product.sku" class="absolute top-3 left-3 bg-slate-200/80 px-2 py-0.5 rounded text-[10px] font-mono text-slate-600 uppercase">
                    {{ product.sku }}
                </div>
                <!-- Price Badge -->
                <div class="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full shadow-sm border border-slate-100 font-bold text-primary-600 text-sm">
                    {{ product.price | currency }}
                </div>
             </div>

             <!-- Card Body -->
             <div class="p-5 flex-grow">
                <h3 class="font-bold text-slate-800 text-lg mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">{{ product.name }}</h3>
                <p class="text-slate-500 text-sm line-clamp-2 min-h-[2.5rem]">{{ product.description || 'ไม่มีรายละเอียดสินค้า' }}</p>
                
                <div class="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
                    <span class="bg-slate-100 px-2 py-1 rounded text-slate-500">หน่วย: {{ product.unit }}</span>
                </div>
             </div>

             <!-- Card Actions (Bottom Row) -->
             <div class="p-3 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button (click)="editProduct(product)" class="flex-1 flex items-center justify-center gap-2 text-slate-600 hover:text-white hover:bg-slate-800 rounded-lg py-2 transition-colors text-sm font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    แก้ไข
                </button>
                <button (click)="deleteProduct(product.id)" class="w-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="ลบสินค้า">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                    </svg>
                </button>
             </div>
          </div>
          
          <!-- Empty State -->
          <div *ngIf="(products$ | async)?.length === 0" class="col-span-full py-16 text-center">
             <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
             </div>
             <h3 class="text-lg font-medium text-slate-900">ยังไม่มีสินค้าในระบบ</h3>
             <p class="text-slate-500 mt-1 mb-6">เริ่มสร้างฐานข้อมูลสินค้าของคุณเพื่อการใช้งานที่สะดวกขึ้น</p>
             <button (click)="openForm()" class="btn-primary inline-flex items-center gap-2">
                + เพิ่มสินค้าแรก
             </button>
          </div>
        </div>
      </div>

      <!-- Form View -->
      <div *ngIf="showForm" class="max-w-2xl mx-auto">
        <div class="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 class="text-xl font-bold text-slate-800 flex items-center gap-3">
                    <span class="p-2 bg-primary-100 text-primary-600 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </span>
                    {{ isEditing ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่' }}
                </h2>
                <button (click)="cancel()" class="text-slate-400 hover:text-slate-600 transition p-1 rounded-full hover:bg-slate-100">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            
            <div class="p-8">
                <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
                  <div class="space-y-6">
                    
                    <!-- Row 1: Name & SKU -->
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="md:col-span-2">
                           <label class="block text-sm font-semibold text-slate-700 mb-2">ชื่อสินค้า <span class="text-red-500">*</span></label>
                           <div class="relative">
                               <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                   <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                   </svg>
                               </div>
                               <input type="text" formControlName="name" class="input-field pl-10" placeholder="ชื่อสินค้า/บริการ">
                           </div>
                        </div>
                        <div>
                           <label class="block text-sm font-semibold text-slate-700 mb-2">รหัสสินค้า (SKU)</label>
                           <div class="relative">
                               <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                   <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 9h2a1 1 0 001-1v-2a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 18h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                   </svg>
                               </div>
                               <input type="text" formControlName="sku" class="input-field pl-10" placeholder="SKU-001">
                           </div>
                        </div>
                    </div>
                    
                    <!-- Row 2: Price & Unit -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div>
                         <label class="block text-sm font-semibold text-slate-700 mb-2">ราคาต่อหน่วย <span class="text-red-500">*</span></label>
                         <div class="relative">
                             <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span class="text-slate-500 font-bold">฿</span>
                             </div>
                             <input type="number" formControlName="price" class="input-field pl-8 font-semibold text-slate-800" placeholder="0.00">
                         </div>
                       </div>
                       <div>
                         <label class="block text-sm font-semibold text-slate-700 mb-2">หน่วยนับ <span class="text-red-500">*</span></label>
                         <div class="relative">
                             <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                             </div>
                             <input type="text" formControlName="unit" class="input-field pl-10" placeholder="ชิ้น, งาน, ครั้ง">
                         </div>
                       </div>
                    </div>

                    <!-- Row 3: Description -->
                    <div>
                       <label class="block text-sm font-semibold text-slate-700 mb-2">รายละเอียด (Description)</label>
                       <textarea formControlName="description" rows="4" class="input-field resize-none" placeholder="รายละเอียดเพิ่มเติม spec หรือขอบเขตงาน..."></textarea>
                    </div>
                  </div>
        
                  <div class="flex items-center justify-end gap-3 mt-10 pt-6 border-t border-slate-100">
                    <button type="button" (click)="cancel()" class="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-600 font-medium hover:bg-slate-50 transition">ยกเลิก</button>
                    <button type="submit" [disabled]="productForm.invalid" class="btn-primary px-8 py-2.5 shadow-lg shadow-primary-500/20">
                      {{ isEditing ? 'บันทึกการแก้ไข' : 'ยืนยันการเพิ่มสินค้า' }}
                    </button>
                  </div>
                </form>
            </div>
        </div>
      </div>
    </div>
  `
})
export class ProductComponent implements OnInit {
  products$;
  productForm: FormGroup;
  showForm = false;
  isEditing = false;
  editingId: string | null = null;

  constructor(
    private dataService: DataService,
    private fb: FormBuilder
  ) {
    this.products$ = this.dataService.getProducts();
    // Initialize form with SKU control
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      sku: [''],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      unit: ['', Validators.required]
    });
  }

  ngOnInit(): void { }

  openForm() {
    this.showForm = true;
    this.isEditing = false;
    this.productForm.reset({ price: 0 });
  }

  editProduct(product: Product) {
    this.showForm = true;
    this.isEditing = true;
    this.editingId = product.id;
    this.productForm.patchValue(product);
  }

  deleteProduct(id: string) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบสินค้านี้?')) {
      this.dataService.deleteProduct(id);
    }
  }

  cancel() {
    this.showForm = false;
    this.productForm.reset();
  }

  onSubmit() {
    if (this.productForm.valid) {
      const productData = this.productForm.value;
      if (this.isEditing && this.editingId) {
        this.dataService.updateProduct({ ...productData, id: this.editingId });
      } else {
        this.dataService.addProduct(productData);
      }
      this.cancel();
    }
  }
}
