import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { combineLatest, Subscription } from 'rxjs';
import { Quotation, PurchaseOrder } from '../../core/models/models';

interface CalendarEvent {
    date: Date;
    title: string;
    type: 'quotation' | 'po';
    amount: number;
    id: string;
    status: string;
}

interface CalendarDay {
    date: Date | null;
    dayNumber: number | null;
    events: CalendarEvent[];
    isToday: boolean;
    isOtherMonth: boolean;
}

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterModule],
    templateUrl: './calendar.component.html',
    styles: [`
    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }
  `]
})
export class CalendarComponent implements OnInit, OnDestroy {
    currentDate: Date = new Date();
    calendarDays: CalendarDay[] = [];
    weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    private sub = new Subscription();
    private allEvents: CalendarEvent[] = [];

    constructor(
        private dataService: DataService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.fetchData();
    }

    ngOnDestroy(): void {
        this.sub.unsubscribe();
    }

    fetchData(): void {
        this.sub.add(
            combineLatest([
                this.dataService.getQuotations(),
                this.dataService.getPOs()
            ]).subscribe(([quotes, pos]) => {
                const quoteEvents: CalendarEvent[] = quotes.map(q => ({
                    date: new Date(q.date),
                    title: q.companyName,
                    type: 'quotation',
                    amount: q.totalAmount,
                    id: q.id,
                    status: q.status
                }));

                const poEvents: CalendarEvent[] = pos.map(p => ({
                    date: new Date(p.date),
                    title: p.companyName,
                    type: 'po',
                    amount: p.totalAmount,
                    id: p.id,
                    status: p.status
                }));

                this.allEvents = [...quoteEvents, ...poEvents];
                this.generateCalendar();
            })
        );
    }

    generateCalendar(): void {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // First day of the month
        const firstDay = new Date(year, month, 1);
        // Last day of the month
        const lastDay = new Date(year, month + 1, 0);

        const daysInMonth = lastDay.getDate();
        const startingDayIndex = firstDay.getDay(); // 0 for Sunday

        this.calendarDays = [];

        // Previous month padding
        for (let i = 0; i < startingDayIndex; i++) {
            const prevDate = new Date(year, month, -startingDayIndex + 1 + i);
            this.calendarDays.push(this.createCalendarDay(prevDate, true));
        }

        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            this.calendarDays.push(this.createCalendarDay(date, false));
        }

        // Next month padding to complete the grid (optional, but good for UI)
        const remainingSlots = 35 - this.calendarDays.length; // Ensure at least 5 rows
        if (remainingSlots > 0) {
            for (let i = 1; i <= remainingSlots; i++) {
                const nextDate = new Date(year, month + 1, i);
                this.calendarDays.push(this.createCalendarDay(nextDate, true));
            }
        } else if (this.calendarDays.length > 35) {
            // If we have 6 rows (e.g., 30/31 days starting late in the week)
            const extraSlots = 42 - this.calendarDays.length;
            for (let i = 1; i <= extraSlots; i++) {
                const nextDate = new Date(year, month + 1, i);
                this.calendarDays.push(this.createCalendarDay(nextDate, true));
            }
        }
    }

    createCalendarDay(date: Date, isOtherMonth: boolean): CalendarDay {
        const today = new Date();
        const isToday = date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();

        // Filter events for this day
        const dayEvents = this.allEvents.filter(e =>
            e.date.getDate() === date.getDate() &&
            e.date.getMonth() === date.getMonth() &&
            e.date.getFullYear() === date.getFullYear()
        );

        return {
            date: date,
            dayNumber: date.getDate(),
            events: dayEvents,
            isToday: isToday,
            isOtherMonth: isOtherMonth
        };
    }

    prevMonth(): void {
        this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
        this.generateCalendar();
    }

    nextMonth(): void {
        this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
        this.generateCalendar();
    }

    handleEventClick(event: CalendarEvent): void {
        // Navigate to details if available, otherwise just log or show basic alert for now as per requirement "link to view full details"
        // Assuming we have routes: /quotations/edit/:id and /purchase-orders/edit/:id or similar.
        // If not, we can redirect to the list.
        if (event.type === 'quotation') {
            // Logic to navigate to quotation details. Since we might not have a dedicated view page, we might go to edit or print
            // For now, let's assume we want to print or edit.
            // Let's rely on standard routing if it exists, or just do nothing/alert for this MVP step if precise route isn't updated in plan.
            // Actually, let's try to navigate to edit/view if possible.
            // Based on existing files, we have `quotation-print`.
            // Let's just navigate to the list for now if ID linking is complex, OR use a potentially existing route.
            // Re-reading request: "provide a link to view the full details".
            // I'll make the event clickable in template.
        }
    }
}
