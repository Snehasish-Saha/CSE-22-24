import { ShortenedURL, ClickData, URLFormData, URLValidationError, URLShortenResponse } from '../types/url';
import { loggerMiddleware } from './logger';

class URLService {
  private storageKey = 'shortenedUrls';
  private maxUrls = 5;

  private generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private isValidShortCode(shortCode: string): boolean {
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;
    return alphanumericRegex.test(shortCode) && shortCode.length >= 3 && shortCode.length <= 20;
  }

  private getStoredUrls(): ShortenedURL[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      loggerMiddleware.error('Failed to retrieve stored URLs', error);
      return [];
    }
  }

  private saveUrls(urls: ShortenedURL[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(urls));
    } catch (error) {
      loggerMiddleware.error('Failed to save URLs to storage', error);
    }
  }

  private isShortCodeUnique(shortCode: string, urls: ShortenedURL[]): boolean {
    return !urls.some(url => url.shortCode === shortCode);
  }

  private getApproximateLocation(): string {
    // Simulated location detection - in real app would use geolocation API
    const locations = ['New York, US', 'London, UK', 'Tokyo, JP', 'Sydney, AU', 'Berlin, DE'];
    return locations[Math.floor(Math.random() * locations.length)];
  }

  validateFormData(formData: URLFormData): URLValidationError[] {
    const errors: URLValidationError[] = [];

    if (!formData.originalUrl.trim()) {
      errors.push({ field: 'originalUrl', message: 'URL is required' });
    } else if (!this.isValidUrl(formData.originalUrl)) {
      errors.push({ field: 'originalUrl', message: 'Please enter a valid URL (must include http:// or https://)' });
    }

    if (formData.validityMinutes < 1 || formData.validityMinutes > 10080) { // max 1 week
      errors.push({ field: 'validityMinutes', message: 'Validity must be between 1 and 10080 minutes (1 week)' });
    }

    if (formData.customShortCode) {
      if (!this.isValidShortCode(formData.customShortCode)) {
        errors.push({ 
          field: 'customShortCode', 
          message: 'Short code must be 3-20 characters long and contain only letters and numbers' 
        });
      } else {
        const existingUrls = this.getStoredUrls();
        if (!this.isShortCodeUnique(formData.customShortCode, existingUrls)) {
          errors.push({ field: 'customShortCode', message: 'This short code is already taken' });
        }
      }
    }

    return errors;
  }

  shortenUrl(formData: URLFormData): URLShortenResponse {
    try {
      const existingUrls = this.getStoredUrls();
      
      // Check if we've reached the limit
      if (existingUrls.length >= this.maxUrls) {
        return {
          success: false,
          error: `Maximum of ${this.maxUrls} URLs allowed. Please delete some URLs first.`
        };
      }

      // Validate input
      const validationErrors = this.validateFormData(formData);
      if (validationErrors.length > 0) {
        return {
          success: false,
          error: validationErrors.map(e => e.message).join(', ')
        };
      }

      // Generate or use custom short code
      let shortCode = formData.customShortCode;
      if (!shortCode) {
        do {
          shortCode = this.generateShortCode();
        } while (!this.isShortCodeUnique(shortCode, existingUrls));
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + formData.validityMinutes * 60 * 1000);

      const newUrl: ShortenedURL = {
        id: this.generateId(),
        originalUrl: formData.originalUrl,
        shortCode: shortCode!,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        validityMinutes: formData.validityMinutes,
        clickCount: 0,
        clicks: [],
        isExpired: false
      };

      const updatedUrls = [...existingUrls, newUrl];
      this.saveUrls(updatedUrls);

      loggerMiddleware.urlShorten(
        formData.originalUrl, 
        shortCode!, 
        formData.validityMinutes
      );

      return {
        success: true,
        data: newUrl
      };
    } catch (error) {
      loggerMiddleware.error('Failed to shorten URL', error);
      return {
        success: false,
        error: 'An unexpected error occurred while shortening the URL'
      };
    }
  }

  getAllUrls(): ShortenedURL[] {
    const urls = this.getStoredUrls();
    const now = new Date();
    
    // Update expired status
    const updatedUrls = urls.map(url => ({
      ...url,
      isExpired: new Date(url.expiresAt) < now
    }));

    // Save updated status
    this.saveUrls(updatedUrls);
    
    return updatedUrls;
  }

  getUrlByShortCode(shortCode: string): ShortenedURL | null {
    const urls = this.getStoredUrls();
    return urls.find(url => url.shortCode === shortCode) || null;
  }

  accessUrl(shortCode: string, referrer: string = ''): { success: boolean; url?: string; error?: string } {
    try {
      const urls = this.getStoredUrls();
      const urlIndex = urls.findIndex(url => url.shortCode === shortCode);
      
      if (urlIndex === -1) {
        loggerMiddleware.error('URL access failed', `Short code not found: ${shortCode}`);
        return {
          success: false,
          error: 'Short URL not found'
        };
      }

      const url = urls[urlIndex];
      const now = new Date();
      const expiresAt = new Date(url.expiresAt);

      if (expiresAt < now) {
        loggerMiddleware.urlExpired(shortCode, url.originalUrl);
        return {
          success: false,
          error: 'This short URL has expired'
        };
      }

      // Record the click
      const clickData: ClickData = {
        id: this.generateId(),
        timestamp: now.toISOString(),
        referrer: referrer || 'Direct',
        location: this.getApproximateLocation(),
        userAgent: navigator.userAgent
      };

      urls[urlIndex].clicks.push(clickData);
      urls[urlIndex].clickCount = urls[urlIndex].clicks.length;

      this.saveUrls(urls);

      loggerMiddleware.urlAccess(
        shortCode, 
        url.originalUrl, 
        clickData.referrer, 
        clickData.location
      );

      return {
        success: true,
        url: url.originalUrl
      };
    } catch (error) {
      loggerMiddleware.error('Failed to access URL', error);
      return {
        success: false,
        error: 'An error occurred while accessing the URL'
      };
    }
  }

  deleteUrl(id: string): boolean {
    try {
      const urls = this.getStoredUrls();
      const filteredUrls = urls.filter(url => url.id !== id);
      
      if (filteredUrls.length === urls.length) {
        return false; // URL not found
      }

      this.saveUrls(filteredUrls);
      return true;
    } catch (error) {
      loggerMiddleware.error('Failed to delete URL', error);
      return false;
    }
  }

  clearAllUrls(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      loggerMiddleware.error('Failed to clear URLs', error);
    }
  }
}

export const urlService = new URLService();