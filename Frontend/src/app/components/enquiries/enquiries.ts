
import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';

import { Enquiry } from '../../models/enquiry.model';
import { Service } from '../../models/service.model';

import { EnquiryApi } from '../../services/enquiry-api';
import { ServiceApi } from '../../services/service-api';
import { AuthService } from '../../services/auth.service';

type EnquiryRow = Enquiry & {
  serviceName: string;
};

@Component({
  selector: 'app-enquiries',
  imports: [FormsModule, NgClass],
  templateUrl: './enquiries.html',
  styleUrl: './enquiries.css'
})
export class Enquiries implements OnInit {

  showForm = false;
  submitted = false;

  customerName = '';
  email = '';
  mobile = '';
  serviceId = 0;
  message = '';

  editingEnquiryId: number | null = null;

  // Selected enquiry for details popup
  selectedEnquiry: EnquiryRow | null = null;

  services = signal<Service[]>([]);
  enquiries = signal<EnquiryRow[]>([]);

  // Loading and error states
  isLoading = signal(false);
  isSaving = signal(false);
  errorMessage = signal('');

  // Save and update error message
  saveErrorMessage = signal('');

  // Delete and status update states
  isDeleting = signal(false);
  deletingEnquiryId = signal<number | null>(null);
  deleteErrorMessage = signal('');

  isUpdatingStatus = signal(false);
  updatingStatusId = signal<number | null>(null);
  statusErrorMessage = signal('');

  searchText = signal('');
  selectedServiceFilter = signal<number | null>(null);
  selectedStatusFilter = signal('');

  // Pagination
  currentPage = signal(1);
  pageSize = signal(5);

  // Sorting
  sortColumn = signal<string>('');
  sortDirection = signal<'asc' | 'desc'>('asc');

  // Sorting Dropdown
  sortMenuColumn = signal<string | null>(null);

  // Filtering and Sorting
  filteredEnquiries = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const selectedService = this.selectedServiceFilter();
    const selectedStatus = this.selectedStatusFilter();

    let result = this.enquiries().filter(enquiry => {

      const matchesSearch =
        enquiry.customerName.toLowerCase().includes(search) ||
        enquiry.email.toLowerCase().includes(search) ||
        enquiry.mobile.includes(search);

      const matchesService =
        selectedService === null ||
        enquiry.serviceId === selectedService;

      const matchesStatus =
        selectedStatus === '' ||
        enquiry.status === selectedStatus;

      return matchesSearch && matchesService && matchesStatus;
    });

    // Sorting
    const column = this.sortColumn();
    const direction = this.sortDirection();

    if (column !== '') {
      result = [...result].sort((a, b) => {
        let valueA = '';
        let valueB = '';

        switch (column) {
          case 'customerName':
            valueA = a.customerName.toLowerCase();
            valueB = b.customerName.toLowerCase();
            break;

          case 'email':
            valueA = a.email.toLowerCase();
            valueB = b.email.toLowerCase();
            break;

          case 'mobile':
            valueA = a.mobile;
            valueB = b.mobile;
            break;

          case 'serviceName':
            valueA = a.serviceName.toLowerCase();
            valueB = b.serviceName.toLowerCase();
            break;
        }

        if (valueA < valueB) {
          return direction === 'asc' ? -1 : 1;
        }

        if (valueA > valueB) {
          return direction === 'asc' ? 1 : -1;
        }

        return 0;
      });
    }

    return result;
  });

  // Total pages
  totalPages = computed(() => {
    return Math.max(
      1,
      Math.ceil(this.filteredEnquiries().length / this.pageSize())
    );
  });

  // Enquiries for current page
  paginatedEnquiries = computed(() => {
    const startIndex = (this.currentPage() - 1) * this.pageSize();

    return this.filteredEnquiries().slice(
      startIndex,
      startIndex + this.pageSize()
    );
  });

  // Starting record number
  startRecord = computed(() => {
    if (this.filteredEnquiries().length === 0) {
      return 0;
    }

    return (this.currentPage() - 1) * this.pageSize() + 1;
  });

  // Ending record number
  endRecord = computed(() => {
    return Math.min(
      this.currentPage() * this.pageSize(),
      this.filteredEnquiries().length
    );
  });

  // Page numbers
  pageNumbers = computed(() => {
    return Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1
    );
  });

  // Validation messages
  get nameError(): string {
    if (!this.submitted) return '';

    if (this.customerName.trim() === '') {
      return 'Please enter customer name.';
    }

    if (this.customerName.trim().length > 100) {
      return 'Customer name cannot exceed 100 characters.';
    }

    return '';
  }

  get emailError(): string {
    if (!this.submitted) return '';

    const emailValue = this.email.trim();
    const emailPattern =
      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

    if (emailValue === '') {
      return 'Please enter email address.';
    }

    if (!emailPattern.test(emailValue)) {
      return 'Please enter a valid email address.';
    }

    if (emailValue.length > 150) {
      return 'Email cannot exceed 150 characters.';
    }

    return '';
  }

  get mobileError(): string {
    if (!this.submitted) return '';

    const mobilePattern = /^[6-9][0-9]{9}$/;

    if (this.mobile.trim() === '') {
      return 'Please enter mobile number.';
    }

    if (!mobilePattern.test(this.mobile.trim())) {
      return 'Enter a valid 10-digit mobile number.';
    }

    return '';
  }

  get serviceError(): string {
    if (!this.submitted) return '';

    if (!Number.isInteger(this.serviceId) || this.serviceId <= 0) {
      return 'Please select a service.';
    }

    return '';
  }

  constructor(
    private enquiryApi: EnquiryApi,
    private serviceApi: ServiceApi,
    private authService: AuthService
  ) { }

  // Check whether the logged-in user is Admin
  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.loadServices();
    this.loadEnquiries();
  }

  loadServices(): void {
    this.serviceApi.getServices().subscribe({
      next: (data) => {
        this.services.set(data.filter(service => service.isActive));
      },
      error: (error) => {
        console.error('Error loading services:', error);
        alert('Unable to load services.');
      }
    });
  }

  // Load enquiries with loading and error handling
  loadEnquiries(): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.enquiryApi.getEnquiries().subscribe({
      next: (data) => {

        const enquiryData: EnquiryRow[] = data.map(enquiry => ({
          ...enquiry,
          status: enquiry.status || 'Pending',
          serviceName: enquiry.service?.serviceName ?? 'Unknown Service'
        }));

        this.enquiries.set(enquiryData);
        this.currentPage.set(1);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Error loading enquiries:', error);

        this.errorMessage.set(
          'Unable to load enquiries. Please check your connection and try again.'
        );

        this.isLoading.set(false);
      }
    });
  }

  // Open or close sorting dropdown
  toggleSortMenu(column: string): void {
    if (this.sortMenuColumn() === column) {
      this.sortMenuColumn.set(null);
    } else {
      this.sortMenuColumn.set(column);
    }
  }

  // Apply selected sorting direction
  applySort(column: string, direction: 'asc' | 'desc'): void {
    this.sortColumn.set(column);
    this.sortDirection.set(direction);
    this.sortMenuColumn.set(null);
    this.currentPage.set(1);
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  changePageSize(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  // Reset page when search changes
  onSearchChange(value: string): void {
    this.searchText.set(value);
    this.currentPage.set(1);
  }

  // Reset page when service filter changes
  onServiceFilterChange(value: number | null): void {
    this.selectedServiceFilter.set(value);
    this.currentPage.set(1);
  }

  // Status filter
  onStatusFilterChange(value: string): void {
    this.selectedStatusFilter.set(value);
    this.currentPage.set(1);
  }

  openForm(): void {
    this.clearForm();
    this.editingEnquiryId = null;
    this.showForm = true;
  }

  closeForm(): void {
    if (this.isSaving()) {
      return;
    }

    this.showForm = false;
    this.clearForm();
    this.editingEnquiryId = null;
  }

  clearForm(): void {
    this.customerName = '';
    this.email = '';
    this.mobile = '';
    this.serviceId = 0;
    this.message = '';
    this.submitted = false;
    this.saveErrorMessage.set('');
  }

  resetFilters(): void {
    this.searchText.set('');
    this.selectedServiceFilter.set(null);
    this.selectedStatusFilter.set('');
    this.currentPage.set(1);
  }

  // Add or Update Enquiry with loading and error handling
  saveEnquiry(): void {

    if (this.isSaving()) {
      return;
    }

    this.submitted = true;
    this.saveErrorMessage.set('');

    if (
      this.nameError ||
      this.emailError ||
      this.mobileError ||
      this.serviceError
    ) {
      return;
    }

    const existingStatus =
      this.editingEnquiryId !== null
        ? this.enquiries().find(
            e => e.enquiryId === this.editingEnquiryId
          )?.status ?? 'Pending'
        : 'Pending';

    const enquiry: Enquiry = {
      enquiryId: this.editingEnquiryId ?? 0,
      customerName: this.customerName.trim(),
      email: this.email.trim(),
      mobile: this.mobile.trim(),
      serviceId: this.serviceId,
      message: this.message.trim() || null,
      status: existingStatus
    };

    this.isSaving.set(true);

    if (this.editingEnquiryId !== null) {

      this.enquiryApi.updateEnquiry(
        this.editingEnquiryId,
        enquiry
      ).subscribe({

        next: () => {
          this.isSaving.set(false);

          alert('Enquiry updated successfully!');

          this.closeForm();
          this.loadEnquiries();
        },

        error: (error) => {
          console.error('Error updating enquiry:', error);

          this.isSaving.set(false);

          this.saveErrorMessage.set(
            'Unable to update enquiry. Please check your details and try again.'
          );
        }
      });

    } else {

      this.enquiryApi.addEnquiry(enquiry).subscribe({

        next: () => {
          this.isSaving.set(false);

          alert('Enquiry added successfully!');

          this.closeForm();
          this.loadEnquiries();
        },

        error: (error) => {
          console.error('Error adding enquiry:', error);

          this.isSaving.set(false);

          this.saveErrorMessage.set(
            'Unable to add enquiry. Please check your details and try again.'
          );
        }
      });
    }
  }

  editEnquiry(enquiry: EnquiryRow): void {
    this.clearForm();

    this.editingEnquiryId = enquiry.enquiryId;
    this.customerName = enquiry.customerName;
    this.email = enquiry.email;
    this.mobile = enquiry.mobile;
    this.serviceId = enquiry.serviceId;
    this.message = enquiry.message ?? '';
    this.showForm = true;
  }

  // Change enquiry status with loading and error handling
  changeEnquiryStatus(
    enquiry: EnquiryRow,
    newStatus: Enquiry['status']
  ): void {

    if (this.isUpdatingStatus()) {
      return;
    }

    const previousStatus = enquiry.status;

    const updatedEnquiry: Enquiry = {
      enquiryId: enquiry.enquiryId,
      customerName: enquiry.customerName,
      email: enquiry.email,
      mobile: enquiry.mobile,
      serviceId: enquiry.serviceId,
      message: enquiry.message,
      status: newStatus
    };

    this.statusErrorMessage.set('');
    this.isUpdatingStatus.set(true);
    this.updatingStatusId.set(enquiry.enquiryId);

    this.enquiryApi.updateEnquiry(
      enquiry.enquiryId,
      updatedEnquiry
    ).subscribe({

      next: () => {
        this.enquiries.update(items =>
          items.map(item =>
            item.enquiryId === enquiry.enquiryId
              ? { ...item, status: newStatus }
              : item
          )
        );

        if (this.selectedEnquiry?.enquiryId === enquiry.enquiryId) {
          this.selectedEnquiry = {
            ...this.selectedEnquiry,
            status: newStatus
          };
        }

        this.isUpdatingStatus.set(false);
        this.updatingStatusId.set(null);
      },

      error: (error) => {
        console.error('Error updating enquiry status:', error);

        // Restore previous status
        this.enquiries.update(items =>
          items.map(item =>
            item.enquiryId === enquiry.enquiryId
              ? { ...item, status: previousStatus }
              : item
          )
        );

        this.statusErrorMessage.set(
          'Unable to update enquiry status. Please try again.'
        );

        this.isUpdatingStatus.set(false);
        this.updatingStatusId.set(null);
      }
    });
  }

  // Delete enquiry with loading and error handling
  deleteEnquiry(enquiryId: number): void {

    if (this.isDeleting()) {
      return;
    }

    const confirmDelete = confirm(
      'Are you sure you want to delete this enquiry?'
    );

    if (!confirmDelete) {
      return;
    }

    this.deleteErrorMessage.set('');
    this.isDeleting.set(true);
    this.deletingEnquiryId.set(enquiryId);

    this.enquiryApi.deleteEnquiry(enquiryId).subscribe({

      next: () => {
        this.isDeleting.set(false);
        this.deletingEnquiryId.set(null);

        alert('Enquiry deleted successfully!');

        this.loadEnquiries();
      },

      error: (error) => {
        console.error('Error deleting enquiry:', error);

        this.deleteErrorMessage.set(
          'Unable to delete enquiry. Please try again.'
        );

        this.isDeleting.set(false);
        this.deletingEnquiryId.set(null);
      }
    });
  }

  // Export filtered enquiries to CSV
  exportToCSV(): void {

    const data = this.filteredEnquiries();

    if (data.length === 0) {
      alert('No enquiries available to export.');
      return;
    }

    const headers = [
      'Enquiry ID',
      'Customer Name',
      'Email',
      'Mobile',
      'Service',
      'Status',
      'Message'
    ];

    const rows = data.map(enquiry => [
      enquiry.enquiryId,
      enquiry.customerName,
      enquiry.email,
      enquiry.mobile,
      enquiry.serviceName,
      enquiry.status,
      enquiry.message ?? ''
    ]);

    const csvContent = [
      headers,
      ...rows
    ]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'Enquiries.csv';

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Open enquiry details popup
  viewEnquiry(enquiry: EnquiryRow): void {
    this.selectedEnquiry = enquiry;
  }

  // Close enquiry details popup
  closeDetails(): void {
    this.selectedEnquiry = null;
  }
}
