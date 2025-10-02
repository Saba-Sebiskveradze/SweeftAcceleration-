import { useState, useEffect, useCallback } from "react";
import { popularPhoto, getStatistics, SearchHistory } from "./data";
import type { Photo, ImageStats } from "./data";
import { useInfiniteScroll, useScrollToTop } from "./hooks/useInfiniteScroll";
import ImageModal from "./ImageModal";
import PhotoGrid from "./components/PhotoGrid";
import SearchInput from "./components/SearchInput";
import ScrollToTopButton from "./components/ScrollToTopButton";
import SearchHistoryList from "./components/SearchHistoryList";

function HistoryPage() {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [displayedPhotos, setDisplayedPhotos] = useState<Photo[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState<Photo | null>(null);
  const [imageStats, setImageStats] = useState<ImageStats | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { showButton, scrollToTop } = useScrollToTop();

  useEffect(() => {
    const history = SearchHistory.getHistory();
    setSearchHistory(history);
  }, []);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await popularPhoto(page, query);
      setDisplayedPhotos((prevPhotos) => [...prevPhotos, ...data]);
      setHasMore(data.length > 0);
    } catch (error) {
      console.error("Error fetching photos:", error);
      setError(error instanceof Error ? error.message : "Failed to load photos");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    if (query) {
      fetchPhotos();
    }
  }, [page, query, fetchPhotos]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  }, [loading, hasMore]);

  useInfiniteScroll({
    loading,
    hasMore,
    onLoadMore: loadMore
  });

  const handleSearchTermClick = useCallback((term: string) => {
    setQuery(term);
    setSearch("");
    setDisplayedPhotos([]);
    setPage(1);
    setHasMore(true);
  }, []);

  // Handle search input changes with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (search.trim() && query !== search) {
        setQuery(search);
        setDisplayedPhotos([]);
        setPage(1);
        setHasMore(true);

        SearchHistory.addSearch(search.trim());
        setSearchHistory(SearchHistory.getHistory());
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [search, query]);

  const handleRemoveSearchTerm = useCallback((term: string) => {
    SearchHistory.removeSearch(term);
    setSearchHistory(SearchHistory.getHistory());
  }, []);

  const handleImageClick = useCallback(async (photo: Photo) => {
    try {
      const stats = await getStatistics(photo.id);
      setImageStats(stats);
      setSelectedImage(photo);
      setIsModalOpen(true);      
    } catch (error) {
      console.error("Error fetching image statistics:", error);
    }
  }, []);
  

  return (
    <div className="space-y-6">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search your history or add new search..."
      />

      {/* Search History */}
      {!query && displayedPhotos.length === 0 && (
        <SearchHistoryList
          history={searchHistory}
          onSearchTermClick={handleSearchTermClick}
          onRemoveSearchTerm={handleRemoveSearchTerm}
        />
      )}

      {/* Photos Results */}
      {(query || displayedPhotos.length > 0) && (
        <>
          {query && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-blue-800 font-medium">Showing results for: "{query}"</span>
              </div>
            </div>
          )}
          
          <PhotoGrid
            photos={displayedPhotos}
            loading={loading}
            error={error}
            onImageClick={handleImageClick}
          />
        </>
      )}

      <ScrollToTopButton
        show={showButton}
        onClick={scrollToTop}
      />

      {/* Image Modal */}
      {isModalOpen && selectedImage && imageStats && (
        <ImageModal
          imageUrl={selectedImage.urls.large}
          downloads={imageStats.downloads}
          views={imageStats.views}
          likes={imageStats.likes}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default HistoryPage;