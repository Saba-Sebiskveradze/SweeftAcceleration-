import React from 'react';

interface SearchHistoryListProps {
  history: string[];
  onSearchTermClick: (term: string) => void;
  onRemoveSearchTerm: (term: string) => void;
}

const SearchHistoryList: React.FC<SearchHistoryListProps> = ({
  history,
  onSearchTermClick,
  onRemoveSearchTerm
}) => {
  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Search History</h2>
          <p className="text-sm text-gray-500 mt-1">Click on any search term to view those images again</p>
        </div>
        <div className="p-6 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No search history</h3>
          <p className="mt-1 text-sm text-gray-500">Start searching to build your history</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">Search History</h2>
        <p className="text-sm text-gray-500 mt-1">Click on any search term to view those images again</p>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {history.map((term, index) => (
          <div
            key={`${term}-${index}`}
            className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150"
            onClick={() => onSearchTermClick(term)}
          >
            <div className="flex items-center space-x-3">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-gray-900 font-medium">{term}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveSearchTerm(term);
              }}
              className="text-gray-400 hover:text-red-500 transition-colors duration-150 p-1 rounded-full hover:bg-red-50"
              aria-label="Remove search term"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchHistoryList;