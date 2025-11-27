import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  selectedRole = 'USER';
  errorMessage = '';
  isLoading = false;
  showPassword = false;

  roles = ['USER', 'AGENT'];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    this.errorMessage = '';

    if (!this.email || !this.password || !this.selectedRole) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;

    this.authService.login(this.email, this.password, this.selectedRole).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (this.selectedRole === 'USER') {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/agent-dashboard']);
        }
      },
      error: (error) => {
        this.isLoading = false;
        const errorResponse = error.error;
        if (errorResponse && errorResponse.message) {
          this.errorMessage = errorResponse.message;
        } else if (errorResponse && errorResponse.reason) {
          this.errorMessage = errorResponse.reason;
        } else {
          this.errorMessage = 'Login failed. Please try again.';
        }
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}
