
import { Cache } from './utils/cache';

const UNSPLASH_ACCESS_KEY = "PPEjk1ZqQ6-670enYsuu0uf35AzYzkFJOvSt0Gx1YVU";
const UNSPLASH_API_BASE = "https://api.unsplash.com";

export interface Photo {
  id: string;
  width: number;
  height: number;
  urls: { 
    large: string; 
    regular: string; 
    raw: string; 
    small: string;
    thumb: string;
  };
  color: string | null;
  user: {
    username: string;
    name: string;
  };
  likes: number;
  description: string | null;
  alt_description: string | null;
}

export interface ImageStats {
  downloads: number;
  views: number;
  likes: number;
}

/**
 * Fetch popular photos or search results with caching
 */
export async function popularPhoto(page: number, search: string): Promise<Photo[]> {
  const cacheKey = `search_${search.trim() || 'popular'}_page_${page}`;
  
  // Try to get from cache first
  const cachedData = Cache.get<Photo[]>(cacheKey);
  if (cachedData) {
    return cachedData;
  }

  try {
    // If no search term, get popular photos
    const endpoint = search.trim() 
      ? `${UNSPLASH_API_BASE}/search/photos`
      : `${UNSPLASH_API_BASE}/photos`;
    
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: "20",
      client_id: UNSPLASH_ACCESS_KEY,
    });

    if (search.trim()) {
      params.append("query", search.trim());
      params.append("order_by", "popular");
    } else {
      params.append("order_by", "popular");
    }

    const res = await fetch(`${endpoint}?${params}`, {
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!res.ok) {
      if (res.status === 403) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }
      if (res.status === 401) {
        throw new Error("Invalid API key. Please check your Unsplash access key.");
      }
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }
    
    const data = await res.json();
    
    // Return results for search, or the array directly for popular photos
    const photos: Photo[] = search.trim() ? data.results : data;
    
    // Cache the results for 30 minutes
    Cache.set(cacheKey, photos);
    
    return photos;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("An unknown error occurred while fetching photos");
  }
}

/**
 * Get image statistics with caching
 */
export async function getStatistics(id: string): Promise<ImageStats> {
  const cacheKey = `stats_${id}`;
  
  // Try to get from cache first
  const cachedStats = Cache.get<ImageStats>(cacheKey);
  if (cachedStats) {
    return cachedStats;
  }

  try {
    const res = await fetch(
      `${UNSPLASH_API_BASE}/photos/${id}/statistics?client_id=${UNSPLASH_ACCESS_KEY}`,
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );
    
    if (!res.ok) {
      if (res.status === 403) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }
      if (res.status === 401) {
        throw new Error("Invalid API key. Please check your Unsplash access key.");
      }
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }
    
    const data = await res.json();
    
    const stats: ImageStats = {
      downloads: data.downloads?.total || 0,
      views: data.views?.total || 0,
      likes: data.likes?.total || 0,
    };

    // Cache stats for 15 minutes (they change more frequently)
    Cache.set(cacheKey, stats, 15 * 60 * 1000);
    
    return stats;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("An unknown error occurred while fetching statistics");
  }
}

/**
 * Search history management
 */
export class SearchHistory {
  private static readonly STORAGE_KEY = 'searchHistory';
  private static readonly MAX_HISTORY_ITEMS = 50;

  static getHistory(): string[] {
    try {
      const history = Cache.get<string[]>(this.STORAGE_KEY) || [];
      return history.slice(0, this.MAX_HISTORY_ITEMS);
    } catch {
      return [];
    }
  }

  static addSearch(term: string): void {
    if (!term.trim()) return;

    const history = this.getHistory();
    const normalizedTerm = term.trim().toLowerCase();
    
    // Remove existing entry if it exists (to move it to the front)
    const filteredHistory = history.filter(
      item => item.toLowerCase() !== normalizedTerm
    );
    
    // Add to the beginning and limit to MAX_HISTORY_ITEMS
    const newHistory = [term.trim(), ...filteredHistory].slice(0, this.MAX_HISTORY_ITEMS);
    
    // Cache for 7 days
    Cache.set(this.STORAGE_KEY, newHistory, 7 * 24 * 60 * 60 * 1000);
  }

  static removeSearch(term: string): void {
    const history = this.getHistory();
    const newHistory = history.filter(item => item !== term);
    Cache.set(this.STORAGE_KEY, newHistory, 7 * 24 * 60 * 60 * 1000);
    
    // Also remove cached search results for this term
    Cache.clearPattern(`search_${term}`);
  }

  static clearHistory(): void {
    Cache.remove(this.STORAGE_KEY);
    Cache.clearPattern('search_');
  }
}