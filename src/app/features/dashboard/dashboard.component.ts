import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/services/data.service';
import { Observable, Subscription, combineLatest, map } from 'rxjs';
import { DashboardStats, Quotation, PurchaseOrder } from '../../core/models/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold text-slate-900 mb-6">ภาพรวม</h1>

      <div *ngIf="stats$ | async as stats" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Revenue Card -->
        <div class="card border-l-4 border-l-green-500">
          <div class="text-sm font-medium text-slate-500 mb-1">รายรับรวม</div>
          <div class="text-2xl font-bold text-slate-900">{{ stats.totalRevenue | currency }}</div>
          <div class="text-xs text-green-600 mt-2 font-medium">จากใบเสนอราคาที่เสร็จสิ้น</div>
        </div>

        <!-- Expenses Card -->
        <div class="card border-l-4 border-l-red-500">
          <div class="text-sm font-medium text-slate-500 mb-1">รายจ่ายรวม</div>
          <div class="text-2xl font-bold text-slate-900">{{ stats.totalExpenses | currency }}</div>
          <div class="text-xs text-red-600 mt-2 font-medium">จากใบสั่งซื้อที่เสร็จสิ้น</div>
        </div>

        <!-- Net Profit Card -->
        <div class="card border-l-4 border-l-blue-500">
          <div class="text-sm font-medium text-slate-500 mb-1">กำไรสุทธิ</div>
          <div class="text-2xl font-bold" [ngClass]="{'text-green-600': stats.netProfit >= 0, 'text-red-600': stats.netProfit < 0}">
            {{ stats.netProfit | currency }}
          </div>
          <div class="text-xs text-slate-500 mt-2 font-medium">รายรับ - รายจ่าย</div>
        </div>

        <!-- Pending Actions -->
        <div class="card border-l-4 border-l-orange-500">
          <div class="text-sm font-medium text-slate-500 mb-1">รายการรอดำเนินการ</div>
          <div class="flex gap-4 mt-2">
             <div class="text-center">
                <div class="text-xl font-bold text-slate-900">{{ stats.pendingQuotes }}</div>
                <div class="text-xs text-slate-500">ใบเสนอราคา</div>
             </div>
             <div class="w-px bg-slate-200"></div>
             <div class="text-center">
                <div class="text-xl font-bold text-slate-900">{{ stats.pendingPOs }}</div>
                <div class="text-xs text-slate-500">ใบสั่งซื้อ</div>
             </div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card p-4 flex flex-col items-center">
            <h3 class="text-lg font-semibold text-slate-700 mb-4 self-start">แนวโน้มรายรับ</h3>
            <div class="w-full h-64 relative">
                <canvas #revenueChart></canvas>
            </div>
        </div>
        <div class="card p-4 flex flex-col items-center">
            <h3 class="text-lg font-semibold text-slate-700 mb-4 self-start">สัดส่วนรายจ่าย</h3>
            <div class="w-full h-64 relative">
                 <canvas #expenseChart></canvas>
            </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <!-- Latest Quotations -->
        <div class="card p-4">
            <h3 class="text-lg font-semibold text-slate-700 mb-4">ใบเสนอราคาล่าสุด</h3>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left text-slate-500">
                    <thead class="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th class="px-4 py-2">วันที่</th>
                            <th class="px-4 py-2">ลูกค้า</th>
                            <th class="px-4 py-2 text-right">ยอดรวม</th>
                            <th class="px-4 py-2 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let q of latestQuotations$ | async" class="border-b hover:bg-slate-50">
                            <td class="px-4 py-2">{{ q.date | date:'dd/MM/yyyy' }}</td>
                            <td class="px-4 py-2 font-medium text-slate-900">{{ q.companyName }}</td>
                            <td class="px-4 py-2 text-right">{{ q.totalAmount | currency }}</td>
                            <td class="px-4 py-2 text-center">
                                <span class="px-2 py-1 rounded-full text-xs font-semibold"
                                    [ngClass]="{
                                        'bg-gray-100 text-gray-800': q.status === 'Draft',
                                        'bg-blue-100 text-blue-800': q.status === 'Sent',
                                        'bg-green-100 text-green-800': q.status === 'Accepted' || q.status === 'Completed',
                                        'bg-red-100 text-red-800': q.status === 'Rejected'
                                    }">
                                    {{ q.status }}
                                </span>
                            </td>
                        </tr>
                        <tr *ngIf="(latestQuotations$ | async)?.length === 0">
                            <td colspan="4" class="px-4 py-4 text-center text-slate-400">ไม่มีข้อมูล</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Latest POs -->
        <div class="card p-4">
            <h3 class="text-lg font-semibold text-slate-700 mb-4">ใบสั่งซื้อล่าสุด</h3>
             <div class="overflow-x-auto">
                <table class="w-full text-sm text-left text-slate-500">
                    <thead class="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th class="px-4 py-2">วันที่</th>
                            <th class="px-4 py-2">ผู้ขาย</th>
                            <th class="px-4 py-2 text-right">ยอดรวม</th>
                            <th class="px-4 py-2 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let p of latestPOs$ | async" class="border-b hover:bg-slate-50">
                            <td class="px-4 py-2">{{ p.date | date:'dd/MM/yyyy' }}</td>
                            <td class="px-4 py-2 font-medium text-slate-900">{{ p.companyName }}</td>
                            <td class="px-4 py-2 text-right">{{ p.totalAmount | currency }}</td>
                            <td class="px-4 py-2 text-center">
                                <span class="px-2 py-1 rounded-full text-xs font-semibold"
                                    [ngClass]="{
                                        'bg-yellow-100 text-yellow-800': p.status === 'Pending',
                                        'bg-blue-100 text-blue-800': p.status === 'Approved',
                                        'bg-green-100 text-green-800': p.status === 'Completed',
                                        'bg-red-100 text-red-800': p.status === 'Cancelled'
                                    }">
                                    {{ p.status }}
                                </span>
                            </td>
                        </tr>
                         <tr *ngIf="(latestPOs$ | async)?.length === 0">
                            <td colspan="4" class="px-4 py-4 text-center text-slate-400">ไม่มีข้อมูล</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  stats$: Observable<DashboardStats>;
  latestQuotations$: Observable<Quotation[]>;
  latestPOs$: Observable<PurchaseOrder[]>;

  @ViewChild('revenueChart') revenueCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('expenseChart') expenseCanvas!: ElementRef<HTMLCanvasElement>;

  private revenueChartInstance: Chart | null = null;
  private expenseChartInstance: Chart | null = null;
  private sub = new Subscription();

  constructor(private dataService: DataService) {
    this.stats$ = this.dataService.getDashboardStats();

    this.latestQuotations$ = this.dataService.getQuotations().pipe(
      map(quotes => [...quotes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5))
    );

    this.latestPOs$ = this.dataService.getPOs().pipe(
      map(pos => [...pos].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5))
    );
  }

  ngOnInit(): void { }

  ngAfterViewInit(): void {
    this.sub.add(
      combineLatest([
        this.dataService.getRevenueTrend(),
        this.dataService.getExpenseDistribution()
      ]).subscribe(([revenue, expenses]) => {
        this.updateRevenueChart(revenue.labels, revenue.data);
        this.updateExpenseChart(expenses.labels, expenses.data);
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.revenueChartInstance?.destroy();
    this.expenseChartInstance?.destroy();
  }

  private updateRevenueChart(labels: string[], data: number[]) {
    if (this.revenueChartInstance) {
      this.revenueChartInstance.data.labels = labels;
      this.revenueChartInstance.data.datasets[0].data = data;
      this.revenueChartInstance.update();
    } else {
      this.revenueChartInstance = new Chart(this.revenueCanvas.nativeElement, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'รายรับ',
            data: data,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }
  }

  private updateExpenseChart(labels: string[], data: number[]) {
    if (this.expenseChartInstance) {
      this.expenseChartInstance.data.labels = labels;
      this.expenseChartInstance.data.datasets[0].data = data;
      this.expenseChartInstance.update();
    } else {
      // Fallback if no data to show something empty or handle it nicely
      if (labels.length === 0) {
        labels = ['No Data'];
        data = [1]; // Dummy to show empty ring
        // Handle visualization logic for empty state if desired, but this is basic
      }

      this.expenseChartInstance = new Chart(this.expenseCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: [
              '#ef4444', '#f59e0b', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right' }
          }
        }
      });
    }
  }
}
