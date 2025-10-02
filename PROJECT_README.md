# Photo Gallery Application

A modern, responsive photo gallery application built with React, TypeScript, and Tailwind CSS, powered by the Unsplash API.

## 🌟 Features

### Core Functionality
- **Two-page navigation**: Home and History pages
- **Popular photos display**: Shows 20 most popular images on the home page
- **Real-time search**: Search functionality with 500ms debouncing
- **Smart caching**: Intelligent caching system to minimize API requests
- **Search history**: Track and revisit previous searches
- **Infinite scroll**: Seamless photo loading on both pages
- **Image modal**: Full-size image view with statistics (downloads, views, likes)

### Technical Highlights
- **Performance optimized**: Custom hooks for infinite scroll and search
- **Responsive design**: Mobile-first approach with Tailwind CSS
- **Type-safe**: Full TypeScript implementation
- **Component-based**: Reusable, modular components
- **Error handling**: Comprehensive error states and user feedback
- **Accessibility**: ARIA labels and keyboard navigation support

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd SweeftAcceleration-
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5174`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── PhotoGrid.tsx   # Photo grid display
│   ├── SearchInput.tsx # Search input component
│   ├── ScrollToTopButton.tsx
│   └── SearchHistoryList.tsx
├── hooks/              # Custom React hooks
│   ├── useInfiniteScroll.ts
│   └── usePhotoSearch.ts
├── utils/              # Utility functions
│   └── cache.ts        # Advanced caching system
├── App.tsx             # Main app component with routing
├── MainPage.tsx        # Home page component
├── HistoryPage.tsx     # History page component
├── ImageModal.tsx      # Full-size image modal
└── data.ts            # API integration and data management
```

## 🔧 Technical Implementation

### Caching Strategy
- **LocalStorage-based**: Persistent caching across sessions
- **Expiration system**: 30-minute expiry for search results, 15-minute for statistics
- **Size management**: Automatic cleanup of old entries
- **Pattern-based clearing**: Efficient cache invalidation

### Search Functionality
- **Debounced input**: 500ms delay to minimize API calls
- **History management**: Up to 50 recent searches stored
- **Duplicate prevention**: Smart deduplication of search terms

### Performance Optimizations
- **Lazy loading**: Images load as they appear in viewport
- **Custom hooks**: Reusable logic for infinite scroll and search
- **Component memoization**: Optimized re-rendering
- **Efficient state management**: Minimal re-renders

## 📱 User Experience Features

### Home Page
- Search bar with real-time suggestions
- Popular photos grid display
- Infinite scroll for seamless browsing
- Responsive image cards with hover effects

### History Page
- Visual search history with click-to-search
- Individual search term removal
- Search results display with context
- Same infinite scroll experience

### Image Modal
- Full-resolution image display
- Statistics: downloads, views, and likes
- Keyboard navigation (ESC to close)
- Click outside to close

## 🎨 Design System

### Colors
- Primary: Blue (500-700)
- Success: Green (500-600)
- Error: Red (500-600)
- Neutral: Gray scale (50-900)

### Animations
- Hover effects on images and buttons
- Smooth scroll-to-top functionality
- Modal fade-in/slide-in animations
- Loading spinners

## 🔗 API Integration

### Unsplash API
- **Endpoint**: `https://api.unsplash.com`
- **Features used**:
  - Popular photos listing
  - Photo search with pagination
  - Image statistics retrieval
- **Rate limiting**: Handled with proper error messages
- **Caching**: Reduces API calls significantly

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🧪 Development

### Linting
```bash
npm run lint
```

### Type Checking
```bash
npx tsc --noEmit
```

## 📦 Dependencies

### Core
- React 19.1.1
- React Router DOM 7.9.3
- TypeScript 5.9.3

### Styling
- Tailwind CSS 4.1.14
- PostCSS 8.5.6

### Development
- Vite 7.1.7
- ESLint 9.36.0

## 🎯 Future Enhancements

- [ ] User authentication and favorites
- [ ] Advanced filtering options
- [ ] Image download functionality
- [ ] Social sharing features
- [ ] Offline support with service workers
- [ ] Progressive Web App (PWA) capabilities

## 📄 License

This project is licensed under the MIT License.