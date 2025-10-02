/**
 * Cache utility for managing localStorage with expiration and size limits
 */

export interface CacheItem<T = unknown> {
  data: T;
  timestamp: number;
  expiry: number;
}

export class Cache {
  private static readonly DEFAULT_EXPIRY = 30 * 60 * 1000; // 30 minutes
  private static readonly MAX_CACHE_SIZE = 50; // Maximum number of cached items

  /**
   * Set an item in cache with optional expiry time
   */
  static set<T>(key: string, data: T, expiryMs: number = this.DEFAULT_EXPIRY): void {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiry: expiryMs
      };

      localStorage.setItem(key, JSON.stringify(item));
      this.cleanupOldEntries();
    } catch (error) {
      console.warn('Failed to set cache item:', error);
    }
  }

  /**
   * Get an item from cache, returns null if expired or not found
   */
  static get<T>(key: string): T | null {
    try {
      const itemStr = localStorage.getItem(key);
      if (!itemStr) return null;

      const item: CacheItem<T> = JSON.parse(itemStr);
      const now = Date.now();

      // Check if expired
      if (now - item.timestamp > item.expiry) {
        localStorage.removeItem(key);
        return null;
      }

      return item.data;
    } catch (error) {
      console.warn('Failed to get cache item:', error);
      return null;
    }
  }

  /**
   * Check if an item exists and is not expired
   */
  static has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Remove an item from cache
   */
  static remove(key: string): void {
    localStorage.removeItem(key);
  }

  /**
   * Clear all cache items that match a pattern
   */
  static clearPattern(pattern: string): void {
    const keys = Object.keys(localStorage).filter(key => key.includes(pattern));
    keys.forEach(key => localStorage.removeItem(key));
  }

  /**
   * Clean up old entries to prevent localStorage from growing too large
   */
  private static cleanupOldEntries(): void {
    try {
      const cacheKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('search_') || key.startsWith('stats_')
      );

      if (cacheKeys.length > this.MAX_CACHE_SIZE) {
        // Sort by timestamp and remove oldest entries
        const entries = cacheKeys
          .map(key => {
            try {
              const item = JSON.parse(localStorage.getItem(key) || '{}');
              return { key, timestamp: item.timestamp || 0 };
            } catch {
              return { key, timestamp: 0 };
            }
          })
          .sort((a, b) => a.timestamp - b.timestamp);

        const toRemove = entries.slice(0, entries.length - this.MAX_CACHE_SIZE + 10);
        toRemove.forEach(({ key }) => localStorage.removeItem(key));
      }
    } catch (error) {
      console.warn('Failed to cleanup cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  static getStats(): { totalItems: number; cacheSize: string } {
    const cacheKeys = Object.keys(localStorage).filter(key => 
      key.startsWith('search_') || key.startsWith('stats_')
    );
    
    const sizeBytes = cacheKeys.reduce((size, key) => {
      const value = localStorage.getItem(key) || '';
      return size + key.length + value.length;
    }, 0);

    return {
      totalItems: cacheKeys.length,
      cacheSize: this.formatBytes(sizeBytes)
    };
  }

  private static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}