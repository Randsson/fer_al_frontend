import axios, { AxiosResponse } from 'axios';
import { 
  ApiResponse, 
  User, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse,
  Event,
  CreateEventRequest,
  Category,
  Review,
  CreateReviewRequest,
  Notification,
  EventFilters
} from '../types';

// Configure axios defaults
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('API Request with token:', config.url);
  } else {
    console.log('API Request without token:', config.url);
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post('/auth/login', data);
    return response.data.data!;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post('/auth/register', { user: data });
    return response.data.data!;
  },

  getProfile: async (): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.get('/auth/profile');
    return response.data.data!;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.put('/auth/profile', { user: data });
    return response.data.data!;
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async (): Promise<Category[]> => {
    const response: AxiosResponse<ApiResponse<Category[]>> = await api.get('/categories');
    return response.data.data!;
  },

  getById: async (id: number): Promise<Category> => {
    const response: AxiosResponse<ApiResponse<Category>> = await api.get(`/categories/${id}`);
    return response.data.data!;
  },

  create: async (data: { name: string; description: string; color: string; icon: string }): Promise<Category> => {
    const response: AxiosResponse<ApiResponse<Category>> = await api.post('/categories', { category: data });
    return response.data.data!;
  },

  update: async (id: number, data: Partial<{ name: string; description: string; color: string; icon: string }>): Promise<Category> => {
    const response: AxiosResponse<ApiResponse<Category>> = await api.put(`/categories/${id}`, { category: data });
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};

// Events API
export const eventsAPI = {
  getAll: async (filters?: EventFilters): Promise<Event[]> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get(`/events?${params}`);
    return response.data.data!;
  },

  getById: async (id: number): Promise<Event> => {
    const response: AxiosResponse<ApiResponse<Event>> = await api.get(`/events/${id}`);
    return response.data.data!;
  },

  create: async (data: CreateEventRequest): Promise<Event> => {
    const response: AxiosResponse<ApiResponse<Event>> = await api.post('/events', { event: data });
    return response.data.data!;
  },

  update: async (id: number, data: Partial<CreateEventRequest>): Promise<Event> => {
    const response: AxiosResponse<ApiResponse<Event>> = await api.put(`/events/${id}`, { event: data });
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/events/${id}`);
  },

  search: async (filters: EventFilters): Promise<Event[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get(`/events/search?${params}`);
    return response.data.data!;
  },

  getFeatured: async (): Promise<Event[]> => {
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get('/events/featured');
    return response.data.data!;
  },

  getUpcoming: async (): Promise<Event[]> => {
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get('/events/upcoming');
    return response.data.data!;
  },

  getInterested: async (): Promise<Event[]> => {
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get('/events/interested');
    return response.data.data!;
  },

  getByCategory: async (categoryId: number): Promise<Event[]> => {
    const response: AxiosResponse<ApiResponse<Event[]>> = await api.get(`/events/by_category/${categoryId}`);
    return response.data.data!;
  },

  toggleInterest: async (id: number): Promise<{ interested: boolean }> => {
    const response: AxiosResponse<ApiResponse<{ interested: boolean }>> = await api.post(`/events/${id}/toggle_interest`);
    return response.data.data!;
  },

  addImage: async (id: number, imageData: { url: string; caption?: string }) => {
    const response: AxiosResponse<ApiResponse<any>> = await api.post(`/events/${id}/images`, { event_image: imageData });
    return response.data.data!;
  },
};

// Reviews API
export const reviewsAPI = {
  getByEvent: async (eventId: number): Promise<Review[]> => {
    const response: AxiosResponse<ApiResponse<Review[]>> = await api.get(`/events/${eventId}/reviews`);
    return response.data.data!;
  },

  create: async (eventId: number, data: CreateReviewRequest): Promise<Review> => {
    const response: AxiosResponse<ApiResponse<Review>> = await api.post(`/events/${eventId}/reviews`, { review: data });
    return response.data.data!;
  },

  update: async (id: number, data: Partial<CreateReviewRequest>): Promise<Review> => {
    const response: AxiosResponse<ApiResponse<Review>> = await api.put(`/reviews/${id}`, { review: data });
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/reviews/${id}`);
  },

  getMyReviews: async (): Promise<Review[]> => {
    const response: AxiosResponse<ApiResponse<Review[]>> = await api.get('/reviews/my_reviews');
    return response.data.data!;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async (): Promise<Notification[]> => {
    const response: AxiosResponse<ApiResponse<Notification[]>> = await api.get('/notifications');
    return response.data.data!;
  },

  markAsRead: async (id: number): Promise<void> => {
    await api.patch(`/notifications/${id}/mark_as_read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await api.patch('/notifications/mark_all_as_read');
  },
};


export default api;

