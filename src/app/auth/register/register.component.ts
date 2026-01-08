import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
    user = {
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    };

    constructor(private authService: AuthService) { }

    onSubmit() {
        if (this.user.password !== this.user.confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        const success = this.authService.register({
            name: this.user.name,
            email: this.user.email,
            password: this.user.password
        });

        if (!success) {
            alert('Email already registered!');
        }
    }
}
