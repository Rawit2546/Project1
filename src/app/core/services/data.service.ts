import { Injectable, inject } from '@angular/core';
import { Company, Quotation, PurchaseOrder, DashboardStats, Product, BusinessProfile } from '../models/models';
import { BehaviorSubject, Observable, map, combineLatest } from 'rxjs';
import { StorageService } from './storage.service';

@Injectable({
    providedIn: 'root'
})
export class DataService {
    private storageService = inject(StorageService);
    private readonly QUOTATION_STORAGE_KEY = 'quotation_data';
    private readonly COMPANY_STORAGE_KEY = 'company_data';
    private readonly PO_STORAGE_KEY = 'po_data';
    private readonly PRODUCT_STORAGE_KEY = 'product_data';
    private readonly BUSINESS_PROFILE_KEY = 'business_profile_data';

    // State Management
    private companiesSubject: BehaviorSubject<Company[]>;
    private quotationsSubject: BehaviorSubject<Quotation[]>;
    private posSubject: BehaviorSubject<PurchaseOrder[]>;
    private productsSubject: BehaviorSubject<Product[]>;
    private businessProfileSubject: BehaviorSubject<BusinessProfile>;

    constructor() {
        // Initialize from Storage or Empty
        this.companiesSubject = new BehaviorSubject<Company[]>(this.storageService.getItem<Company[]>(this.COMPANY_STORAGE_KEY) || []);
        this.quotationsSubject = new BehaviorSubject<Quotation[]>(this.storageService.getItem<Quotation[]>(this.QUOTATION_STORAGE_KEY) || []);
        this.posSubject = new BehaviorSubject<PurchaseOrder[]>(this.storageService.getItem<PurchaseOrder[]>(this.PO_STORAGE_KEY) || []);
        this.productsSubject = new BehaviorSubject<Product[]>(this.storageService.getItem<Product[]>(this.PRODUCT_STORAGE_KEY) || []);

        const defaultProfile: BusinessProfile = {
            name: 'ชื่อบริษัทของคุณ (My Organization)',
            address: 'ที่อยู่บริษัท...',
            taxId: '',
            phone: '',
            email: '',
            logoUrl: ''
        };
        this.businessProfileSubject = new BehaviorSubject<BusinessProfile>(this.storageService.getItem<BusinessProfile>(this.BUSINESS_PROFILE_KEY) || defaultProfile);
    }

    // --- Company ---
    getCompanies(): Observable<Company[]> {
        return this.companiesSubject.asObservable();
    }

    addCompany(company: Company): void {
        const current = this.companiesSubject.value;
        const newCompanies = [...current, { ...company, id: this.generateId() }];
        this.companiesSubject.next(newCompanies);
        this.saveCompanies(newCompanies);
    }

    updateCompany(company: Company): void {
        const current = this.companiesSubject.value;
        const index = current.findIndex(c => c.id === company.id);
        if (index !== -1) {
            current[index] = company;
            const newCompanies = [...current];
            this.companiesSubject.next(newCompanies);
            this.saveCompanies(newCompanies);
        }
    }

    private saveCompanies(companies: Company[]): void {
        this.storageService.setItem(this.COMPANY_STORAGE_KEY, companies);
    }

    // --- Products ---
    getProducts(): Observable<Product[]> {
        return this.productsSubject.asObservable();
    }

    addProduct(product: Product): void {
        const current = this.productsSubject.value;
        const newProducts = [...current, { ...product, id: this.generateId() }];
        this.productsSubject.next(newProducts);
        this.saveProducts(newProducts);
    }

    updateProduct(product: Product): void {
        const current = this.productsSubject.value;
        const index = current.findIndex(p => p.id === product.id);
        if (index !== -1) {
            current[index] = product;
            const newProducts = [...current];
            this.productsSubject.next(newProducts);
            this.saveProducts(newProducts);
        }
    }

    deleteProduct(id: string): void {
        const current = this.productsSubject.value;
        const newProducts = current.filter(p => p.id !== id);
        this.productsSubject.next(newProducts);
        this.saveProducts(newProducts);
    }

    private saveProducts(products: Product[]): void {
        this.storageService.setItem(this.PRODUCT_STORAGE_KEY, products);
    }

    // --- Business Profile ---
    getBusinessProfile(): Observable<BusinessProfile> {
        return this.businessProfileSubject.asObservable();
    }

    updateBusinessProfile(profile: BusinessProfile): void {
        this.businessProfileSubject.next(profile);
        this.storageService.setItem(this.BUSINESS_PROFILE_KEY, profile);
    }

    // --- Quotation ---
    getQuotations(): Observable<Quotation[]> {
        return this.quotationsSubject.asObservable();
    }

    getQuotationById(id: string): Observable<Quotation | undefined> {
        return this.quotationsSubject.pipe(map(qs => qs.find(q => q.id === id)));
    }

    addQuotation(quotation: Quotation): void {
        const current = this.quotationsSubject.value;
        const newQuotations = [...current, { ...quotation, id: this.generateId() }];
        this.quotationsSubject.next(newQuotations);
        this.saveQuotations(newQuotations);
    }

    updateQuotation(quotation: Quotation): void {
        const current = this.quotationsSubject.value;
        const index = current.findIndex(q => q.id === quotation.id);
        if (index !== -1) {
            current[index] = quotation;
            const newQuotations = [...current];
            this.quotationsSubject.next(newQuotations);
            this.saveQuotations(newQuotations);
        }
    }

    private saveQuotations(quotations: Quotation[]): void {
        this.storageService.setItem(this.QUOTATION_STORAGE_KEY, quotations);
    }

    deleteQuotation(id: string): void {
        const current = this.quotationsSubject.value;
        const newQuotations = current.filter(q => q.id !== id);
        this.quotationsSubject.next(newQuotations);
        this.saveQuotations(newQuotations);
    }

    // --- Purchase Order ---
    getPOs(): Observable<PurchaseOrder[]> {
        return this.posSubject.asObservable();
    }

    getPOById(id: string): Observable<PurchaseOrder | undefined> {
        return this.posSubject.pipe(map(ps => ps.find(p => p.id === id)));
    }

    addPO(po: PurchaseOrder): void {
        const current = this.posSubject.value;
        const newPOs = [...current, { ...po, id: this.generateId() }];
        this.posSubject.next(newPOs);
        this.savePOs(newPOs);
    }

    updatePO(po: PurchaseOrder): void {
        const current = this.posSubject.value;
        const index = current.findIndex(p => p.id === po.id);
        if (index !== -1) {
            current[index] = po;
            const newPOs = [...current];
            this.posSubject.next(newPOs);
            this.savePOs(newPOs);
        }
    }

    private savePOs(pos: PurchaseOrder[]): void {
        this.storageService.setItem(this.PO_STORAGE_KEY, pos);
    }

    // --- Dashboard Logic ---
    getDashboardStats(): Observable<DashboardStats> {
        return combineLatest([
            this.quotationsSubject,
            this.posSubject
        ]).pipe(
            map(([quotes, pos]) => {
                const completedQuotes = quotes.filter(q => q.status === 'Completed');
                const completedPOs = pos.filter(p => p.status === 'Completed');

                const totalRevenue = completedQuotes.reduce((sum, q) => sum + q.totalAmount, 0);
                const totalExpenses = completedPOs.reduce((sum, p) => sum + p.totalAmount, 0);

                return {
                    totalRevenue,
                    totalExpenses,
                    netProfit: totalRevenue - totalExpenses,
                    pendingQuotes: quotes.filter(q => q.status === 'Sent' || q.status === 'Draft').length,
                    pendingPOs: pos.filter(p => p.status === 'Pending').length
                };
            })
        );
    }

    getRevenueTrend(): Observable<{ labels: string[], data: number[] }> {
        return this.quotationsSubject.pipe(
            map(quotes => {
                const completed = quotes.filter(q => q.status === 'Completed');
                const months: { [key: string]: number } = {};

                // Initialize last 6 months
                for (let i = 5; i >= 0; i--) {
                    const d = new Date();
                    d.setMonth(d.getMonth() - i);
                    const monthName = d.toLocaleString('default', { month: 'short' });
                    months[monthName] = 0;
                }

                completed.forEach(q => {
                    const date = new Date(q.date);
                    const monthName = date.toLocaleString('default', { month: 'short' });
                    if (months.hasOwnProperty(monthName)) {
                        months[monthName] += q.totalAmount;
                    }
                });

                return {
                    labels: Object.keys(months),
                    data: Object.values(months)
                };
            })
        );
    }

    getExpenseDistribution(): Observable<{ labels: string[], data: number[] }> {
        return this.posSubject.pipe(
            map(pos => {
                const completed = pos.filter(p => p.status === 'Completed');
                const distribution: { [key: string]: number } = {};

                completed.forEach(p => {
                    const name = p.companyName || 'Unknown';
                    distribution[name] = (distribution[name] || 0) + p.totalAmount;
                });

                return {
                    labels: Object.keys(distribution),
                    data: Object.values(distribution)
                };
            })
        );
    }

    private generateId(): string {
        return Math.random().toString(36).substr(2, 9);
    }
}
