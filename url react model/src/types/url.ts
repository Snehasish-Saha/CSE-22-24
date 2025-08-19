export interface ShortenedURL {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: string;
  expiresAt: string;
  validityMinutes: number;
  clickCount: number;
  clicks: ClickData[];
  isExpired: boolean;
}

export interface ClickData {
  id: string;
  timestamp: string;
  referrer: string;
  location: string;
  userAgent: string;
}

export interface URLFormData {
  originalUrl: string;
  validityMinutes: number;
  customShortCode?: string;
}

export interface URLValidationError {
  field: string;
  message: string;
}

export interface URLShortenResponse {
  success: boolean;
  data?: ShortenedURL;
  error?: string;
}