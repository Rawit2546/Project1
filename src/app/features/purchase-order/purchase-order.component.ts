import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { PurchaseOrder, Company } from '../../core/models/models';
import { map } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-purchase-order',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-slate-900">ใบสั่งซื้อ</h1>
        <button *ngIf="!showForm" (click)="openForm()" class="btn-primary">
          + สร้างใบสั่งซื้อ
        </button>
      </div>

      <!-- List View -->
      <div *ngIf="!showForm">
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th class="p-4">เลขที่เอกสาร</th>
                <th class="p-4">ผู้ขาย</th>
                <th class="p-4">วันที่</th>
                <th class="p-4">ยอดรวม</th>
                <th class="p-4">สถานะ</th>
                <th class="p-4">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let po of pos$ | async" class="hover:bg-slate-50 transition">
                <td class="p-4 font-medium text-slate-900">{{ po.number }}</td>
                <td class="p-4">{{ po.companyName }}</td>
                <td class="p-4 text-slate-500">{{ po.date | date }}</td>
                <td class="p-4 font-semibold">{{ po.totalAmount | currency }}</td>
                <td class="p-4">
                   <span [ngClass]="{
                    'badge-success': po.status === 'Approved' || po.status === 'Completed',
                    'badge-warning': po.status === 'Pending',
                    'badge-danger': po.status === 'Cancelled'
                  }" class="badge">
                    {{ po.status }}
                  </span>
                </td>
                <td class="p-4 flex gap-2">
                  <button (click)="printPO(po.id)" class="text-slate-400 hover:text-slate-600" title="Print/PDF">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clip-rule="evenodd" />
                    </svg>
                  </button>
                  <button (click)="editPO(po)" class="text-primary-600 hover:text-primary-700 font-medium text-sm">แก้ไข</button>
                </td>
              </tr>
            </tbody>
          </table>
           <div *ngIf="(pos$ | async)?.length === 0" class="p-8 text-center text-slate-500">
            ไม่พบใบสั่งซื้อ เริ่มต้นสร้างได้เลย
          </div>
        </div>
      </div>

      <!-- Form View -->
      <div *ngIf="showForm" class=" max-w-4xl mx-auto card">
        <div class="flex justify-between items-start mb-6">
            <h2 class="text-xl font-bold">{{ isEditing ? 'แก้ไขใบสั่งซื้อ' : 'สร้างใบสั่งซื้อใหม่' }}</h2>
            <div class="text-sm text-slate-500">{{ form.get('number')?.value }}</div>
        </div>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Header Info -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-b border-slate-100 pb-8">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">ผู้ขาย (บริษัท)</label>
              <select formControlName="companyId" class="input-field">
                <option value="" disabled>เลือกผู้ขาย</option>
                <option *ngFor="let c of companies$ | async" [value]="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">วันที่สั่งซื้อ</label>
              <input type="date" formControlName="date" class="input-field">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">สถานะ</label>
              <select formControlName="status" class="input-field">
                <option value="Pending">รอดำเนินการ</option>
                <option value="Approved">อนุมัติ</option>
                <option value="Completed">เสร็จสิ้น</option>
                <option value="Cancelled">ยกเลิก</option>
              </select>
            </div>
          </div>

          <!-- Line Items -->
          <div class="mb-8">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-semibold text-lg">รายการสินค้า</h3>
                <button type="button" (click)="addItem()" class="text-primary-600 text-sm font-medium hover:underline">+ เพิ่มรายการ</button>
            </div>
            
            <div formArrayName="items" class="space-y-3">
              <div *ngFor="let item of items.controls; let i=index" [formGroupName]="i" class="flex gap-4 items-start">
                <div class="flex-grow">
                    <input type="text" formControlName="description" placeholder="รายละเอียด" class="input-field">
                </div>
                <div class="w-24">
                    <input type="number" formControlName="quantity" placeholder="จำนวน" class="input-field" (input)="calculateTotal(i)">
                </div>
                <div class="w-32">
                    <input type="number" formControlName="unitPrice" placeholder="ราคาต้นทุน" class="input-field" (input)="calculateTotal(i)">
                </div>
                <div class="w-32 pt-2 text-right font-medium text-slate-700">
                    {{ item.get('total')?.value | currency }}
                </div>
                <button type="button" (click)="removeItem(i)" class="pt-2 text-red-500 hover:text-red-700">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                    </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Totals -->
          <div class="flex justify-end border-t border-slate-100 pt-6 mb-8">
             <div class="w-64 space-y-2">
                <div class="flex justify-between items-center text-lg font-bold text-slate-900">
                    <span>ต้นทุนรวม</span>
                    <span>{{ totalAmount | currency }}</span>
                </div>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3">
            <button type="button" (click)="cancel()" class="btn-secondary">ยกเลิก</button>
            <button type="submit" [disabled]="form.invalid" class="btn-primary">
              {{ isEditing ? 'บันทึกการแก้ไข' : 'ยืนยันการสร้าง' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class PurchaseOrderComponent implements OnInit {
  pos$;
  companies$;

  form: FormGroup;
  showForm = false;
  isEditing = false;
  editingId: string | null = null;
  totalAmount = 0;

  constructor(
    private dataService: DataService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.pos$ = this.dataService.getPOs();
    this.companies$ = this.dataService.getCompanies();

    this.form = this.fb.group({
      number: [''],
      companyId: ['', Validators.required],
      companyName: [''],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      deliveryDate: [''],
      status: ['Pending', Validators.required],
      items: this.fb.array([]),
      totalAmount: [0]
    });
  }

  ngOnInit(): void { }

  get items() {
    return this.form.get('items') as FormArray;
  }

  addItem() {
    const itemForm = this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      total: [0]
    });
    this.items.push(itemForm);
  }

  removeItem(index: number) {
    this.items.removeAt(index);
    this.calculateGrandTotal();
  }

  calculateTotal(index: number) {
    const item = this.items.at(index);
    const qty = item.get('quantity')?.value || 0;
    const price = item.get('unitPrice')?.value || 0;
    const total = qty * price;
    item.patchValue({ total }, { emitEvent: false });
    this.calculateGrandTotal();
  }

  calculateGrandTotal() {
    this.totalAmount = this.items.controls.reduce((sum, control) => sum + (control.get('total')?.value || 0), 0);
  }

  openForm() {
    this.showForm = true;
    this.isEditing = false;
    this.form.reset({
      number: 'PO-' + Math.floor(Math.random() * 10000),
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      totalAmount: 0
    });
    this.items.clear();
    this.addItem();
    this.totalAmount = 0;
  }

  editPO(po: PurchaseOrder) {
    this.showForm = true;
    this.isEditing = true;
    this.editingId = po.id;
    this.form.patchValue(po);

    this.items.clear();
    po.items.forEach(item => {
      this.items.push(this.fb.group({
        description: [item.description, Validators.required],
        quantity: [item.quantity, [Validators.required, Validators.min(1)]],
        unitPrice: [item.unitPrice, [Validators.required, Validators.min(0)]],
        total: [item.total]
      }));
    });
    this.calculateGrandTotal();
  }

  cancel() {
    this.showForm = false;
  }

  onSubmit() {
    if (this.form.valid) {
      const formVal = this.form.value;

      this.companies$.pipe(map(companies => companies.find(c => c.id === formVal.companyId))).subscribe(c => {
        const payload: PurchaseOrder = {
          ...formVal,
          companyName: c?.name || 'Unknown',
          totalAmount: this.totalAmount
        };

        if (this.isEditing && this.editingId) {
          this.dataService.updatePO({ ...payload, id: this.editingId });
        } else {
          this.dataService.addPO(payload);
        }
        this.cancel();
      });
    }
  }
  printPO(id: string) {
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/purchase-orders', id, 'print'])
    );
    window.open(url, '_blank');
  }
}
