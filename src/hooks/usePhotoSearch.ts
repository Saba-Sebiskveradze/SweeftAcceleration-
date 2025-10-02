import { useState, useEffect, useCallback } from 'react';
import { popularPhoto, SearchHistory } from '../data';
import type { Photo } from '../data';

interface UsePhotoSearchOptions {
  debounceMs?: number;
  perPage?: number;
}

interface UsePhotoSearchReturn {
  photos: Photo[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  loadMore: () => void;
  resetSearch: () => void;
}

/**
 * Custom hook for photo search with caching and infinite scroll
 */
export const usePhotoSearch = ({
  debounceMs = 500,
  perPage = 20
}: UsePhotoSearchOptions = {}): UsePhotoSearchReturn => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const fetchPhotos = useCallback(async (currentPage: number, currentQuery: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await popularPhoto(currentPage, currentQuery);
      
      if (currentPage === 1) {
        setPhotos(data);
      } else {
        setPhotos(prevPhotos => [...prevPhotos, ...data]);
      }
      
      setHasMore(data.length === perPage);
    } catch (err) {
      console.error('Error fetching photos:', err);
      setError(err instanceof Error ? err.message : 'Failed to load photos');
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [perPage]);

  // Handle search term changes with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query !== searchTerm) {
        setQuery(searchTerm);
        setPage(1);
        setHasMore(true);
        
        // Add to search history if not empty
        if (searchTerm.trim()) {
          SearchHistory.addSearch(searchTerm.trim());
        }
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, query, debounceMs]);

  // Fetch photos when query or page changes
  useEffect(() => {
    fetchPhotos(page, query);
  }, [fetchPhotos, page, query]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(prevPage => prevPage + 1);
    }
  }, [loading, hasMore]);

  const resetSearch = useCallback(() => {
    setSearchTerm('');
    setQuery('');
    setPhotos([]);
    setPage(1);
    setHasMore(true);
    setError(null);
  }, []);

  return {
    photos,
    loading,
    error,
    hasMore,
    searchTerm,
    setSearchTerm,
    loadMore,
    resetSearch
  };
};