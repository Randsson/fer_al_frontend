// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

// User types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone?: string;
  user_type: 'visitor' | 'organizer' | 'admin';
  address?: string;
  avatar?: string;
  latitude?: string;
  longitude?: string;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  password_confirmation: string;
  first_name: string;
  last_name: string;
  phone?: string;
  user_type: 'visitor' | 'organizer';
  address?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Category types
export interface Category {
  id: number;
  name: string;
  description: string;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

// Event types
export interface Event {
  id: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  address: string;
  latitude: string;
  longitude: string;
  status: 'draft' | 'published' | 'cancelled' | 'finished';
  featured: boolean;
  duration_hours: number;
  average_rating: number | null;
  total_reviews: number;
  category: Category;
  organizer: {
    id: number;
    name: string;
    email: string;
  };
  images: EventImage[];
  created_at: string;
  updated_at: string;
  interested_users_count?: number;
  user_interested?: boolean;
}

export interface CreateEventRequest {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  address: string;
  category_id: number;
  status?: 'draft' | 'published';
  featured?: boolean;
}

// Event Image types
export interface EventImage {
  id: number;
  url: string;
  caption?: string;
}

// Review types
export interface Review {
  id: number;
  rating: number;
  comment: string;
  user: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
  event?: {
    id: number;
    title: string;
    category: string;
  };
}

export interface CreateReviewRequest {
  rating: number;
  comment: string;
}

// Notification types
export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: 'event_reminder' | 'event_update' | 'new_review' | 'event_cancelled' | 'system_message';
  read: boolean;
  event?: {
    id: number;
    title: string;
  };
  created_at: string;
}

// Search and filter types
export interface EventFilters {
  q?: string;
  category_id?: number;
  start_date?: string;
  end_date?: string;
  latitude?: number;
  longitude?: number;
  distance?: number;
  page?: number;
  featured?: boolean;
}

// Location types
export interface Location {
  latitude: number;
  longitude: number;
}

// Form types
export interface ContactForm {
  name: string;
  email: string;
  message: string;
}

