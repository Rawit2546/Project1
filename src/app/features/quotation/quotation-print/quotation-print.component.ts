
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { Quotation } from '../../../core/models/models';
import { Observable, switchMap } from 'rxjs';

@Component({
   selector: 'app-quotation-print',
   standalone: true,
   imports: [CommonModule],
   template: `
    <div class="print-container" *ngIf="quotation$ | async as quote">
      <!-- Actions (Hidden on Print) -->
      <div class="no-print flex justify-end mb-4 gap-2">
        <button (click)="print()" class="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
          Print / Save PDF
        </button>
      </div>

      <!-- A4 Page -->
      <div class="page bg-white shadow-lg mx-auto p-8 relative text-slate-900" id="print-section">
        
        <!-- Header -->
        <div class="flex justify-between items-start mb-8 border-b-2 border-slate-800 pb-6">
          <div>
             <h1 class="text-3xl font-bold text-slate-800 tracking-wider">ใบเสนอราคา</h1>
             <p class="text-sm uppercase text-slate-500 mt-1">Quotation</p>
          </div>
          <div class="text-right" *ngIf="dataService.getBusinessProfile() | async as profile">
             <ng-container *ngIf="profile.logoUrl">
                 <img [src]="profile.logoUrl" alt="Logo" class="h-16 mb-2 object-contain ml-auto">
             </ng-container>
             <h2 class="text-xl font-bold text-primary-700">{{ profile.name }}</h2>
             <p class="text-sm text-slate-600 whitespace-pre-line">{{ profile.address }}</p>
             <p class="text-sm text-slate-600 mt-1">
                 <span *ngIf="profile.phone">โทร: {{ profile.phone }}</span>
                 <span *ngIf="profile.phone && profile.taxId"> | </span>
                 <span *ngIf="profile.taxId">เลขผู้เสียภาษี: {{ profile.taxId }}</span>
             </p>
             <p *ngIf="profile.email" class="text-sm text-slate-600">อีเมล: {{ profile.email }}</p>
          </div>
        </div>

        <!-- Info Section -->
        <div class="flex justify-between mb-8">
          <div class="w-1/2">
             <h3 class="font-bold text-slate-700 border-b border-slate-300 pb-1 mb-2 inline-block">ลูกค้า (Customer)</h3>
             <div class="text-sm">
                <p class="font-semibold text-lg">{{ quote.companyName }}</p>
                <!-- Address would go here if we had it in the Quotation object, or fetched Company details. 
                     For now assuming simple display. -->
                <p class="text-slate-600 mt-1">สำนักงานใหญ่</p> 
             </div>
          </div>
          <div class="w-1/3 space-y-2">
             <div class="flex justify-between border-b border-slate-200 pb-1">
                <span class="text-slate-500 text-sm">เลขที่เอกสาร (No.):</span>
                <span class="font-bold">{{ quote.number }}</span>
             </div>
             <div class="flex justify-between border-b border-slate-200 pb-1">
                <span class="text-slate-500 text-sm">วันที่ (Date):</span>
                <span class="font-bold">{{ quote.date | date:'dd/MM/yyyy' }}</span>
             </div>
             <div class="flex justify-between border-b border-slate-200 pb-1">
                 <span class="text-slate-500 text-sm">ผู้จัดทำ (Prepared By):</span>
                 <span class="font-medium">Admin User</span>
             </div>
          </div>
        </div>

        <!-- Items Table -->
        <div class="mb-8">
           <table class="w-full text-left border-collapse">
              <thead>
                 <tr class="bg-slate-100 text-slate-700 text-sm border-y border-slate-300">
                    <th class="p-3 w-12 text-center">#</th>
                    <th class="p-3">รายละเอียด (Description)</th>
                    <th class="p-3 w-24 text-right">จำนวน<br>(Qty)</th>
                    <th class="p-3 w-32 text-right">ราคา/หน่วย<br>(Unit Price)</th>
                    <th class="p-3 w-32 text-right">จำนวนเงิน<br>(Amount)</th>
                 </tr>
              </thead>
              <tbody class="text-sm">
                 <tr *ngFor="let item of quote.items; let i = index" class="border-b border-slate-100">
                    <td class="p-3 text-center text-slate-500">{{ i + 1 }}</td>
                    <td class="p-3">{{ item.description }}</td>
                    <td class="p-3 text-right">{{ item.quantity }}</td>
                    <td class="p-3 text-right">{{ item.unitPrice | number:'1.2-2' }}</td>
                    <td class="p-3 text-right font-medium">{{ item.total | number:'1.2-2' }}</td>
                 </tr>
                 <!-- Empty Rows Filler (Optional, for aesthetics) -->
                 <tr *ngIf="quote.items.length < 5" class="h-12 border-b border-slate-100">
                    <td colspan="5"></td>
                 </tr>
              </tbody>
           </table>
        </div>

        <!-- Totals -->
        <div class="flex justify-end mb-12">
           <div class="w-1/2 md:w-5/12 space-y-3">
              <div class="flex justify-between items-center text-sm">
                 <span class="font-bold text-slate-700">ยอดรวมเป็นเงิน (Subtotal)</span>
                 <span class="font-medium">{{ (quote.totalAmount - (quote.vatEnabled ? (quote.totalAmount * 7 / 107) : 0) + (quote.discount || 0)) | number:'1.2-2' }}</span>
              </div>
              
              <div *ngIf="quote.discount" class="flex justify-between items-center text-sm text-red-600">
                 <span class="font-bold">หักส่วนลด (Discount)</span>
                 <span class="font-medium">-{{ quote.discount | number:'1.2-2' }}</span>
              </div>

              <div *ngIf="quote.vatEnabled" class="flex justify-between items-center text-sm">
                 <span class="text-slate-600">ภาษีมูลค่าเพิ่ม (VAT 7%)</span>
                 <span class="text-slate-600">{{ (quote.totalAmount * 7 / 107) | number:'1.2-2' }}</span> 
              </div>

              <div class="flex justify-between items-center text-lg border-t-2 border-slate-800 pt-2">
                 <span class="font-bold text-slate-900">ยอดรวมสุทธิ (Grand Total)</span>
                 <span class="font-bold text-primary-700">{{ quote.totalAmount | number:'1.2-2' }}</span>
              </div>
              <div class="text-right text-xs text-slate-500 mt-1">
                 (ราคานี้รวมภาษีมูลค่าเพิ่มแล้ว)
              </div>
           </div>
        </div>

        <!-- Signatures -->
        <div class="flex justify-between items-end mt-auto pt-12">
            <div class="text-center w-5/12">
               <div class="border-b border-slate-400 mb-2 w-full h-8"></div>
               <p class="font-semibold text-sm">ผู้สั่งซื้อ / Customer Acceptance</p>
               <p class="text-xs text-slate-500">วันที่ ............/............/............</p>
            </div>
            
            <div class="text-center w-5/12">
               <!-- Mock Signature could go here -->
               <div class="h-8 mb-2 flex items-end justify-center">
                  <span class="font-cursive text-xl text-blue-600 transform -rotate-6">Admin User</span>
               </div>
               <div class="border-b border-slate-400 mb-2 w-full"></div>
               <p class="font-semibold text-sm">ผู้มีอำนาจลงนาม / Authorized Signature</p>
               <p class="text-xs text-slate-500">วันที่ {{ quote.date | date:'dd/MM/yyyy' }}</p>
            </div>
        </div>

      </div>
    </div>
  `,
   styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
    
    :host {
       font-family: 'Sarabun', sans-serif;
       background-color: #525659;
       min-height: 100vh;
       display: block;
       padding: 2rem;
    }

    .page {
       width: 210mm;
       min-height: 297mm;
       padding: 15mm 20mm;
    }

    @media print {
       :host {
          padding: 0;
          background-color: white;
       }
       .print-container {
          width: 100%;
       }
       .page {
          width: 100%;
          min-height: auto;
          box-shadow: none;
          margin: 0;
          padding: 0;
       }
       .no-print {
          display: none !important;
       }
       /* Tailwind overrides for print if needed */
    }

    .font-cursive {
        font-family: 'Brush Script MT', cursive;
    }
  `]
})
export class QuotationPrintComponent implements OnInit {
   route = inject(ActivatedRoute);
   dataService = inject(DataService);

   quotation$!: Observable<Quotation | undefined>;

   ngOnInit() {
      this.quotation$ = this.route.paramMap.pipe(
         switchMap(params => {
            const id = params.get('id');
            return this.dataService.getQuotationById(id || '');
         })
      );
   }

   print() {
      window.print();
   }
}
