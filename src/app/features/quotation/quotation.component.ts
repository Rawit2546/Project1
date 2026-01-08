import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormsModule, FormControl } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Quotation, Company, Product } from '../../core/models/models';
import { map, startWith, combineLatest, first, Observable } from 'rxjs';

@Component({
  selector: 'app-quotation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="p-6">
      <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 class="text-2xl font-bold text-slate-900">ใบเสนอราคา</h1>
        
        <div *ngIf="!showForm" class="flex gap-3 w-full md:w-auto">
            <div class="relative flex-grow md:w-64">
                <input [formControl]="searchControl" type="text" placeholder="ค้นหาลูกค้า หรือ เลขที่เอกสาร..." class="input-field pl-10 w-full">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                </svg>
            </div>
            <button (click)="openForm()" class="btn-primary whitespace-nowrap">
              + สร้างใบเสนอราคา
            </button>
        </div>
      </div>

      <!-- List View -->
      <div *ngIf="!showForm">
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th class="p-4">เลขที่เอกสาร</th>
                <th class="p-4">ลูกค้า/บริษัท</th>
                <th class="p-4">วันที่</th>
                <th class="p-4">ยอดรวม</th>
                <th class="p-4">สถานะ</th>
                <th class="p-4">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let quote of quotations$ | async" class="hover:bg-slate-50 transition">
                <td class="p-4 font-medium text-slate-900">{{ quote.number }}</td>
                <td class="p-4">{{ quote.companyName }}</td>
                <td class="p-4 text-slate-500">{{ quote.date | date }}</td>
                <td class="p-4 font-semibold">{{ quote.totalAmount | currency }}</td>
                <td class="p-4">
                  <span [ngClass]="{
                    'badge-success': quote.status === 'Accepted' || quote.status === 'Completed',
                    'badge-warning': quote.status === 'Sent',
                    'badge-info': quote.status === 'Draft',
                    'badge-danger': quote.status === 'Rejected'
                  }" class="badge">
                    {{ quote.status }}
                  </span>
                </td>
                <td class="p-4 flex gap-2">
                  <button (click)="editQuotation(quote)" class="text-primary-600 hover:text-primary-700 font-medium text-sm">แก้ไข</button>
                  <button (click)="printQuotation(quote.id)" class="text-slate-500 hover:text-slate-700" title="พิมพ์">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                  </button>
                  <button (click)="deleteQuotation(quote.id)" class="text-red-500 hover:text-red-700" title="ลบ">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="(quotations$ | async)?.length === 0" class="p-8 text-center text-slate-500">
            ไม่พบใบเสนอราคา เริ่มต้นสร้างได้เลย
          </div>
        </div>
      </div>

      <!-- Form View -->
      <div *ngIf="showForm" class=" max-w-4xl mx-auto card">
        <div class="flex justify-between items-start mb-6">
            <h2 class="text-xl font-bold">{{ isEditing ? 'แก้ไขใบเสนอราคา' : 'สร้างใบเสนอราคาใหม่' }}</h2>
            <div class="text-sm text-slate-500">{{ form.get('number')?.value }}</div>
        </div>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Header Info -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-b border-slate-100 pb-8">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">ลูกค้า (บริษัท)</label>
              <select formControlName="companyId" class="input-field" (change)="onCompanySelect($event)">
                <option value="" disabled>เลือกบริษัท</option>
                <option *ngFor="let c of companies$ | async" [value]="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">วันที่</label>
              <input type="date" formControlName="date" class="input-field">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">สถานะ</label>
              <select formControlName="status" class="input-field">
                <option value="Draft">แบบร่าง</option>
                <option value="Sent">ส่งแล้ว</option>
                <option value="Accepted">ตอบรับ</option>
                <option value="Completed">เสร็จสิ้น</option>
                <option value="Rejected">ปฏิเสธ</option>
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
                    <!-- Product Selection -->
                    <select (change)="onProductSelect($event, i)" class="input-field mb-2 text-sm">
                        <option value="">-- เลือกสินค้า --</option>
                        <option *ngFor="let p of products$ | async" [value]="p.id">{{ p.name }}</option>
                    </select>
                    <!-- Description Override -->
                    <input type="text" formControlName="description" class="input-field" placeholder="รายละเอียดรายการ">
                  </div>
                  <div class="w-24">
                    <input type="number" formControlName="quantity" (input)="calculateTotal(i)" class="input-field text-right" min="1">
                  </div>
                <div class="w-32">
                    <input type="number" formControlName="unitPrice" placeholder="ราคา/หน่วย" class="input-field" (input)="calculateTotal(i)">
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
            <div class="w-80 space-y-3">
                <div class="flex justify-between items-center text-slate-600">
                    <span>ยอดรวม (Subtotal)</span>
                    <span>{{ calculateSubtotal() | currency }}</span>
                </div>
                
                <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-slate-700">ส่วนลด (Discount)</span>
                    <input type="number" formControlName="discount" class="input-field w-32 text-right" (input)="calculateGrandTotal()">
                </div>

                <div class="flex justify-between items-center">
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" formControlName="vatEnabled" class="w-4 h-4 text-primary-600 rounded" (change)="calculateGrandTotal()">
                        <span class="text-sm font-medium text-slate-700">คิด VAT 7%</span>
                    </label>
                    <span class="text-slate-600" *ngIf="form.get('vatEnabled')?.value">
                        {{ calculateVat() | currency }}
                    </span>
                </div>

                <div class="flex justify-between items-center text-lg font-bold text-slate-900 border-t border-slate-200 pt-3">
                    <span>ยอดรวมสุทธิ</span>
                    <span>{{ totalAmount | currency }}</span>
                </div>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3">
            <button type="button" *ngIf="isEditing && editingId" (click)="printQuotation(editingId)" class="btn-secondary flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                พิมพ์
            </button>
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
export class QuotationComponent implements OnInit {
  quotations$;
  companies$;

  form: FormGroup;
  showForm = false;
  isEditing = false;
  editingId: string | null = null;
  totalAmount = 0;

  searchControl = new FormControl('');
  products$: Observable<Product[]>;

  constructor(
    private dataService: DataService,
    private fb: FormBuilder
  ) {
    this.products$ = this.dataService.getProducts();
    this.initForm();
    this.companies$ = this.dataService.getCompanies();
    this.quotations$ = combineLatest([
      this.dataService.getQuotations(),
      this.searchControl.valueChanges.pipe(startWith(''))
    ]).pipe(
      map(([quotes, search]) => {
        const term = (search || '').toLowerCase();
        return quotes.filter(q =>
          q.companyName?.toLowerCase().includes(term) ||
          q.number.toLowerCase().includes(term)
        );
      })
    );
    this.companies$ = this.dataService.getCompanies();

    this.form = this.fb.group({
      number: [''],
      companyId: ['', Validators.required],
      companyName: [''], // Hidden field specifically to store denormalized name
      date: [new Date().toISOString().split('T')[0], Validators.required],
      dueDate: [''],
      status: ['Draft', Validators.required],
      items: this.fb.array([]),
      discount: [0],
      vatEnabled: [false],
      totalAmount: [0]
    });
  }

  initForm() {
    this.form = this.fb.group({
      number: [''],
      companyId: ['', Validators.required],
      companyName: [''],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      dueDate: [''],
      status: ['Draft', Validators.required],
      items: this.fb.array([]),
      discount: [0],
      vatEnabled: [false],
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

  calculateSubtotal() {
    return this.items.controls.reduce((sum, control) => sum + (control.get('total')?.value || 0), 0);
  }

  calculateVat() {
    const subtotal = this.calculateSubtotal();
    const discount = this.form.get('discount')?.value || 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    return this.form.get('vatEnabled')?.value ? afterDiscount * 0.07 : 0;
  }

  calculateGrandTotal() {
    const subtotal = this.calculateSubtotal();
    const discount = this.form.get('discount')?.value || 0;
    const vat = this.calculateVat();
    this.totalAmount = Math.max(0, subtotal - discount) + vat;
  }

  onCompanySelect(event: any) {
    // In a real app we'd look this up, here we trust the select change or just find it from observable
    // For simplicity, we'll just set it when submitting or use a helper
  }

  openForm() {
    this.showForm = true;
    this.isEditing = false;
    this.form.reset({
      number: 'QT-' + Math.floor(Math.random() * 10000), // Random ID for demo
      date: new Date().toISOString().split('T')[0],
      status: 'Draft',
      discount: 0,
      vatEnabled: false,
      totalAmount: 0
    });
    this.items.clear();
    this.addItem(); // Start with one empty item
    this.totalAmount = 0;
  }

  editQuotation(quote: Quotation) {
    this.showForm = true;
    this.isEditing = true;
    this.editingId = quote.id;
    this.form.patchValue(quote);

    this.items.clear();
    quote.items.forEach(item => {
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

      // Look up company name to denormalize
      this.companies$.pipe(map(companies => companies.find(c => c.id === formVal.companyId))).subscribe(c => {
        const payload: Quotation = {
          ...formVal,
          companyName: c?.name || 'Unknown',
          totalAmount: this.totalAmount
        };

        if (this.isEditing && this.editingId) {
          this.dataService.updateQuotation({ ...payload, id: this.editingId });
        } else {
          this.dataService.addQuotation(payload);
        }
        this.cancel();
      });
    }
  }

  deleteQuotation(id: string) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบใบเสนอราคานี้?')) {
      this.dataService.deleteQuotation(id);
    }
  }


  onProductSelect(event: any, index: number) {
    const productId = event.target.value;
    if (!productId) return;

    this.dataService.getProducts().pipe(first()).subscribe(products => {
      const product = products.find(p => p.id === productId);
      if (product) {
        const item = this.items.at(index);
        item.patchValue({
          description: product.name + (product.description ? ' - ' + product.description : ''),
          unitPrice: product.price
        });
        this.calculateTotal(index);
      }
    });
  }

  printQuotation(id: string) {
    window.open('/quotations/' + id + '/print', '_blank');
  }
}
