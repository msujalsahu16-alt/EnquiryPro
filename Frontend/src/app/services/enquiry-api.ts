
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Enquiry } from '../models/enquiry.model';

@Injectable({
  providedIn: 'root'
})
export class EnquiryApi {

  private apiUrl = 'https://enquirypro.runasp.net/api/Enquiries';

  constructor(private http: HttpClient) { }

  // Get all enquiries
  getEnquiries(): Observable<Enquiry[]> {
    return this.http.get<Enquiry[]>(this.apiUrl);
  }

  // Get enquiry by ID
  getEnquiryById(id: number): Observable<Enquiry> {
    return this.http.get<Enquiry>(`${this.apiUrl}/${id}`);
  }

  // Add new enquiry
  addEnquiry(enquiry: Enquiry): Observable<Enquiry> {
    const enquiryData = {
      ...enquiry,
      status: 'Pending' as const
    };

    return this.http.post<Enquiry>(this.apiUrl, enquiryData);
  }

  // Update existing enquiry
  updateEnquiry(id: number, enquiry: Enquiry): Observable<Enquiry> {
    return this.http.put<Enquiry>(`${this.apiUrl}/${id}`, enquiry);
  }

  // Delete enquiry
  deleteEnquiry(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text'
    });
  }
}
