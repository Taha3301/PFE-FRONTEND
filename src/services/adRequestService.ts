import { api } from './api';

export interface AdRequestSubmission {
  Name: string;
  Email: string;
  Title: string;
  Description: string;
  LinkUrl: string;
  ImageUrls: string[];
  StartDate: string | null;
  EndDate: string | null;
  Notes?: string | null;
}

// Interface for backend response with $values wrapper
interface ApiResponse<T> {
  $id: string;
  $values: T[];
}

// Interface for imageUrls with $values wrapper
interface ImageUrlsResponse {
  $id: string;
  $values: string[];
}

export interface AdRequest {
  $id?: string;
  id: number;
  name: string;
  email: string;
  title: string;
  description: string;
  linkUrl: string;
  imageUrls: ImageUrlsResponse;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
  status: string;
  rejectionReason?: string;
}

// Normalizes an AdRequest from the backend format to a simpler format for frontend use
export interface NormalizedAdRequest {
  Id: number;
  Name: string;
  Email: string;
  Title: string;
  Description: string;
  LinkUrl: string;
  ImageUrls: string[];
  StartDate: string | null;
  EndDate: string | null;
  Notes: string | null;
  CreatedAt: string;
  Status: string;
  RejectionReason?: string;
}

// Helper function to normalize API response to the format our frontend expects
const normalizeAdRequest = (request: AdRequest): NormalizedAdRequest => {
  return {
    Id: request.id,
    Name: request.name,
    Email: request.email,
    Title: request.title,
    Description: request.description,
    LinkUrl: request.linkUrl,
    ImageUrls: Array.isArray(request.imageUrls?.$values) ? request.imageUrls.$values : [],
    StartDate: request.startDate,
    EndDate: request.endDate,
    Notes: request.notes,
    CreatedAt: request.createdAt,
    Status: request.status,
    RejectionReason: request.rejectionReason
  };
};

// Flag to use mock data or real API
const useMockData = false; // Set to false to use real API

// Mock data for testing - this will only be used if useMockData is true
const mockAdRequests: NormalizedAdRequest[] = [
  {
    Id: 1,
    Name: 'John Doe',
    Email: 'john@example.com',
    Title: 'Summer Sale Promotion',
    Description: 'Promote our summer collection with special discounts',
    LinkUrl: 'https://example.com/summer-sale',
    ImageUrls: ['https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'],
    StartDate: '2023-06-01',
    EndDate: '2023-08-31',
    Notes: 'Please feature prominently on homepage',
    CreatedAt: '2023-05-15T10:30:00Z',
    Status: 'Pending'
  },
  {
    Id: 2,
    Name: 'Jane Smith',
    Email: 'jane@example.com',
    Title: 'New Product Launch',
    Description: 'Announcing our revolutionary new product line',
    LinkUrl: 'https://example.com/new-product',
    ImageUrls: ['https://res.cloudinary.com/demo/image/upload/v1312461204/sample2.jpg', 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample3.jpg'],
    StartDate: '2023-07-15',
    EndDate: '2023-09-15',
    Notes: null,
    CreatedAt: '2023-06-20T14:45:00Z',
    Status: 'Approved'
  },
  {
    Id: 3,
    Name: 'Robert Johnson',
    Email: 'robert@example.com',
    Title: 'Holiday Special Offer',
    Description: 'Special discounts for the holiday season',
    LinkUrl: 'https://example.com/holiday-special',
    ImageUrls: ['https://res.cloudinary.com/demo/image/upload/v1312461204/sample4.jpg'],
    StartDate: '2023-11-15',
    EndDate: '2023-12-31',
    Notes: 'Targeting holiday shoppers',
    CreatedAt: '2023-10-05T09:15:00Z',
    Status: 'Pending'
  },
  {
    Id: 4,
    Name: 'Sarah Williams',
    Email: 'sarah@example.com',
    Title: 'Back to School Campaign',
    Description: 'Promotions for students and teachers',
    LinkUrl: 'https://example.com/back-to-school',
    ImageUrls: ['https://res.cloudinary.com/demo/image/upload/v1312461204/sample5.jpg'],
    StartDate: '2023-08-01',
    EndDate: '2023-09-30',
    Notes: 'Focus on educational products',
    CreatedAt: '2023-07-10T11:20:00Z',
    Status: 'Rejected',
    RejectionReason: 'Campaign timing conflicts with our existing promotions.'
  }
];

// Ad Request API functions
export const adRequestService = {
  // Public ad request submission
  submitAdRequest: (adRequest: AdRequestSubmission) => {
    if (useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            data: { message: 'Ad request submitted successfully', requestId: Math.floor(Math.random() * 1000) + 5 }
          });
        }, 500);
      });
    }
    return api.post('/ad-request/submit', adRequest);
  },
    
  // Admin functions
  getAllAdRequests: async () => {
    if (useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ data: mockAdRequests });
        }, 700);
      });
    }
    
    try {
      const response = await api.get<ApiResponse<AdRequest>>('/ad-request/admin/list');
      
      console.log('Raw API response:', response.data);
      
      // Check if response is in the expected format with $values
      if (response.data && response.data.$values) {
        // Map each ad request to the normalized format
        const normalizedRequests = response.data.$values.map(normalizeAdRequest);
        return { data: normalizedRequests };
      } 
      
      return { data: [] };
    } catch (error) {
      console.error('Error fetching ad requests:', error);
      throw error;
    }
  },
    
  getAdRequestById: async (id: number) => {
    if (useMockData) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const adRequest = mockAdRequests.find(ar => ar.Id === id);
          if (adRequest) {
            resolve({ data: adRequest });
          } else {
            reject({ response: { status: 404, data: { message: 'Ad request not found' } } });
          }
        }, 300);
      });
    }
    
    try {
      const response = await api.get<AdRequest>(`/ad-request/admin/${id}`);
      
      // Normalize the response
      const normalizedRequest = normalizeAdRequest(response.data);
      return { data: normalizedRequest };
    } catch (error) {
      console.error(`Error fetching ad request with ID ${id}:`, error);
      throw error;
    }
  },
    
  updateAdRequestStatus: (id: number, status: string) => {
    if (useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const adRequest = mockAdRequests.find(ar => ar.Id === id);
          if (adRequest) {
            adRequest.Status = status;
          }
          resolve({ data: { message: 'Ad request status updated successfully' } });
        }, 400);
      });
    }
    return api.put(`/ad-request/admin/update-status/${id}`, { status });
  },
    
  approveAdRequest: (id: number) => {
    if (useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const adRequest = mockAdRequests.find(ar => ar.Id === id);
          if (adRequest) {
            adRequest.Status = 'Approved';
          }
          resolve({ data: { message: 'Ad request approved successfully' } });
        }, 400);
      });
    }
    return api.put(`/ad-request/admin/approve/${id}`);
  },
    
  rejectAdRequest: (id: number, reason: string) => {
    if (useMockData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const adRequest = mockAdRequests.find(ar => ar.Id === id);
          if (adRequest) {
            adRequest.Status = 'Rejected';
            adRequest.RejectionReason = reason;
          }
          resolve({ data: { message: 'Ad request rejected successfully' } });
        }, 400);
      });
    }
    return api.put(`/ad-request/admin/reject/${id}`, { reason });
  }
}; 