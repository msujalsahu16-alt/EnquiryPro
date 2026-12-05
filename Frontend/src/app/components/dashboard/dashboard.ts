
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Enquiry } from '../../models/enquiry.model';
import { Service } from '../../models/service.model';

import { EnquiryApi } from '../../services/enquiry-api';
import { ServiceApi } from '../../services/service-api';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  enquiries = signal<Enquiry[]>([]);
  services = signal<Service[]>([]);

  totalEnquiries = signal(0);
  totalServices = signal(0);
  activeServices = signal(0);
  inactiveServices = signal(0);

  pendingEnquiries = signal(0);
  inProgressEnquiries = signal(0);
  completedEnquiries = signal(0);

  constructor(
    private enquiryApi: EnquiryApi,
    private serviceApi: ServiceApi
  ) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {

    // Load Enquiries
    this.enquiryApi.getEnquiries().subscribe({
      next: (data) => {

        const enquiryList = Array.isArray(data) ? data : [];

        this.enquiries.set(enquiryList);
        this.totalEnquiries.set(enquiryList.length);

        this.pendingEnquiries.set(
          enquiryList.filter(enquiry => enquiry.status === 'Pending').length
        );

        this.inProgressEnquiries.set(
          enquiryList.filter(enquiry => enquiry.status === 'In Progress').length
        );

        this.completedEnquiries.set(
          enquiryList.filter(enquiry => enquiry.status === 'Completed').length
        );
      },
      error: (error) => {
        console.error('Error loading enquiries:', error);

        this.enquiries.set([]);
        this.totalEnquiries.set(0);
        this.pendingEnquiries.set(0);
        this.inProgressEnquiries.set(0);
        this.completedEnquiries.set(0);
      }
    });

    // Load Services
    this.serviceApi.getServices().subscribe({
      next: (data) => {

        const serviceList = Array.isArray(data) ? data : [];

        this.services.set(serviceList);
        this.totalServices.set(serviceList.length);

        this.activeServices.set(
          serviceList.filter(service => service.isActive).length
        );

        this.inactiveServices.set(
          serviceList.filter(service => !service.isActive).length
        );
      },
      error: (error) => {
        console.error('Error loading services:', error);

        this.services.set([]);
        this.totalServices.set(0);
        this.activeServices.set(0);
        this.inactiveServices.set(0);
      }
    });
  }
}
