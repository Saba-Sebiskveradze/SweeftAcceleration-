import { useState, useCallback } from "react";
import { getStatistics } from "./data";
import type { Photo, ImageStats } from "./data";
import { usePhotoSearch } from "./hooks/usePhotoSearch";
import { useInfiniteScroll, useScrollToTop } from "./hooks/useInfiniteScroll";
import ImageModal from "./ImageModal";
import PhotoGrid from "./components/PhotoGrid";
import SearchInput from "./components/SearchInput";
import ScrollToTopButton from "./components/ScrollToTopButton";

function MainPage() {
  const [selectedImage, setSelectedImage] = useState<Photo | null>(null);
  const [imageStats, setImageStats] = useState<ImageStats | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    photos,
    loading,
    error,
    hasMore,
    searchTerm,
    setSearchTerm,
    loadMore
  } = usePhotoSearch();
console.log(selectedImage);
console.log(imageStats);


  const { showButton, scrollToTop } = useScrollToTop();

  useInfiniteScroll({
    loading,
    hasMore,
    onLoadMore: loadMore
  });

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
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Search for photos..."
      />

      <PhotoGrid
        photos={photos}
        loading={loading}
        error={error}
        onImageClick={handleImageClick}
      />

      <ScrollToTopButton
        show={showButton}
        onClick={scrollToTop}
      />

      {/* Image Modal */}
      {isModalOpen && selectedImage && imageStats && (
        <ImageModal
          imageUrl={selectedImage.urls.small}
          downloads={imageStats.downloads}
          views={imageStats.views}
          likes={selectedImage.likes}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default MainPage;
