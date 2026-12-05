
export interface Enquiry {
  enquiryId: number;
  customerName: string;
  email: string;
  mobile: string;
  serviceId: number;
  message: string | null;
  status: 'Pending' | 'In Progress' | 'Completed';

  service?: {
    serviceId: number;
    serviceName: string;
    description: string | null;
    isActive: boolean;
  } | null;
}
