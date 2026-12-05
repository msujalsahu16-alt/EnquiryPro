
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Service } from '../../models/service.model';
import { ServiceApi } from '../../services/service-api';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-services',
  imports: [FormsModule],
  templateUrl: './services.html',
  styleUrl: './services.css'
})
export class Services implements OnInit {

  showForm: boolean = false;

  serviceName: string = '';
  description: string = '';
  isActive: boolean = true;

  editingServiceId: number | null = null;

  services = signal<Service[]>([]);

  constructor(
    private serviceApi: ServiceApi,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadServices();
  }

  // Load services from backend
  loadServices(): void {
    this.serviceApi.getServices().subscribe({
      next: (data) => {
        this.services.set(data);
        console.log('Services loaded:', this.services().length);
      },
      error: (error) => {
        console.error('Error loading services:', error);
        alert('Unable to load services. Please check the backend.');
      }
    });
  }

  // Open Add Service form (ADMIN ONLY)
  openForm(): void {

    if (!this.authService.isAdmin()) {
      return;
    }

    this.clearForm();
    this.editingServiceId = null;
    this.showForm = true;
  }

  // Open Edit Service form (ADMIN ONLY)
  editService(service: Service): void {

    if (!this.authService.isAdmin()) {
      return;
    }

    this.editingServiceId = service.serviceId;
    this.serviceName = service.serviceName;
    this.description = service.description ?? '';
    this.isActive = service.isActive;

    this.showForm = true;
  }

  // Close form
  closeForm(): void {
    this.showForm = false;
    this.clearForm();
    this.editingServiceId = null;
  }

  // Clear form fields
  clearForm(): void {
    this.serviceName = '';
    this.description = '';
    this.isActive = true;
  }

  // Save new service or update existing service (ADMIN ONLY)
  saveService(): void {

    if (!this.authService.isAdmin()) {
      return;
    }

    if (this.serviceName.trim() === '') {
      alert('Please enter Service Name');
      return;
    }

    const service: Service = {
      serviceId: this.editingServiceId ?? 0,
      serviceName: this.serviceName.trim(),
      description: this.description.trim() || null,
      isActive: this.isActive
    };

    // UPDATE operation
    if (this.editingServiceId !== null) {

      this.serviceApi.updateService(
        this.editingServiceId,
        service
      ).subscribe({
        next: () => {
          alert('Service updated successfully!');
          this.closeForm();
          this.loadServices();
        },
        error: (error) => {
          console.error('Error updating service:', error);
          alert('Unable to update service.');
        }
      });

    } else {

      // CREATE operation
      this.serviceApi.addService(service).subscribe({
        next: () => {
          alert('Service added successfully!');
          this.closeForm();
          this.loadServices();
        },
        error: (error) => {
          console.error('Error adding service:', error);
          alert('Unable to add service.');
        }
      });

    }
  }

  // DELETE operation (ADMIN ONLY)
  deleteService(serviceId: number): void {

    if (!this.authService.isAdmin()) {
      return;
    }

    const confirmDelete = confirm(
      'Are you sure you want to delete this service?'
    );

    if (confirmDelete) {

      this.serviceApi.deleteService(serviceId).subscribe({
        next: () => {
          alert('Service deleted successfully!');
          this.loadServices();
        },
        error: (error) => {
          console.error('Error deleting service:', error);
          alert('Unable to delete service. It may be linked to an enquiry.');
        }
      });

    }
  }

}
