import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private router = inject(Router);
    private storageService = inject(StorageService);

    private readonly STORAGE_KEY = 'quotation_users';
    private readonly CURRENT_USER_KEY = 'quotation_current_user';

    private currentUserSubject = new BehaviorSubject<any>(this.storageService.getItem(this.CURRENT_USER_KEY));
    currentUser$ = this.currentUserSubject.asObservable();

    constructor() { }

    register(user: any): boolean {
        const users = this.getUsers();
        // Check if email already exists
        if (users.find((u: any) => u.email === user.email)) {
            return false; // Email already in use
        }

        users.push(user);
        this.storageService.setItem(this.STORAGE_KEY, users);
        this.login(user.email, user.password); // Auto login
        return true;
    }

    login(email: string, password: string): boolean {
        const users = this.getUsers();
        const user = users.find((u: any) => u.email === email && u.password === password);

        if (user) {
            this.storageService.setItem(this.CURRENT_USER_KEY, user);
            this.currentUserSubject.next(user);
            this.router.navigate(['/dashboard']);
            return true;
        }
        return false;
    }

    logout() {
        this.storageService.removeItem(this.CURRENT_USER_KEY);
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    getUser() {
        return this.storageService.getItem(this.CURRENT_USER_KEY);
    }

    isLoggedIn(): boolean {
        return !!this.getUser();
    }

    updateProfile(updatedUser: any): boolean {
        const users = this.getUsers();
        const index = users.findIndex((u: any) => u.email === updatedUser.email); // Assuming email is the ID for now

        if (index !== -1) {
            users[index] = { ...users[index], ...updatedUser };
            this.storageService.setItem(this.STORAGE_KEY, users);

            // Should also update current user if it's the one logged in
            const currentUser = this.getUser();
            if (currentUser && (currentUser as any).email === updatedUser.email) {
                this.storageService.setItem(this.CURRENT_USER_KEY, users[index]);
                this.currentUserSubject.next(users[index]);
            }
            return true;
        }
        return false;
    }

    private getUsers(): any[] {
        return this.storageService.getItem<any[]>(this.STORAGE_KEY) || [];
    }
}
