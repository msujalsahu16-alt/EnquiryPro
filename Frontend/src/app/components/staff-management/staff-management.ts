
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

import {
  AuthService,
  StaffUser
} from '../../services/auth.service';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe
  ],
  templateUrl: './staff-management.html',
  styleUrl: './staff-management.css'
})
export class StaffManagement implements OnInit {

  users: StaffUser[] = [];

  isLoading = false;
  isSaving = false;

  showForm = false;

  errorMessage = '';
  successMessage = '';

  fullName = '';
  email = '';
  password = '';

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  // LOAD ALL USERS
  loadUsers(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getAllUsers().subscribe({

      next: (response) => {

        console.log('Users received:', response);

        this.users = response;
        this.isLoading = false;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Error loading users:', error);

        this.errorMessage = 'Unable to load staff members.';
        this.isLoading = false;

        this.cdr.detectChanges();

      }

    });

  }

  // OPEN REGISTRATION FORM
  openForm(): void {
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // CLOSE REGISTRATION FORM
  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  // REGISTER NEW STAFF MEMBER
  registerStaff(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.fullName.trim()) {
      this.errorMessage = 'Full name is required.';
      return;
    }

    if (!this.email.trim()) {
      this.errorMessage = 'Email is required.';
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (!this.password.trim()) {
      this.errorMessage = 'Password is required.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must contain at least 6 characters.';
      return;
    }

    const request = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    };

    this.isSaving = true;

    this.authService.registerStaff(request).subscribe({

      next: (response) => {

        console.log('Staff registered:', response);

        this.successMessage = 'Staff member registered successfully.';

        this.isSaving = false;

        this.resetForm();
        this.showForm = false;

        this.cdr.detectChanges();

        this.loadUsers();

      },

      error: (error) => {

        console.error('Registration error:', error);

        this.isSaving = false;

        if (error.status === 409) {
          this.errorMessage = 'This email is already registered.';
        }
        else if (error.status === 400) {

          const validationErrors = error.error?.errors;

          if (validationErrors?.Email) {
            this.errorMessage = 'Please enter a valid email address.';
          }
          else if (validationErrors?.FullName) {
            this.errorMessage = 'Please enter a valid full name.';
          }
          else if (validationErrors?.Password) {
            this.errorMessage = 'Please enter a valid password.';
          }
          else {
            this.errorMessage = 'Please check the entered details.';
          }

        }
        else {
          this.errorMessage = 'Unable to register staff member. Please try again.';
        }

        this.cdr.detectChanges();

      }

    });

  }

  // RESET FORM
  resetForm(): void {
    this.fullName = '';
    this.email = '';
    this.password = '';
  }

}
