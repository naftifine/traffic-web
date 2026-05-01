import { useCallback, useEffect, useRef, useState } from 'react';
import { searchPlaces } from '../utils/geocoding';
import './PlacesSearch.css';

/**
 * Component tìm kiếm địa điểm với autocomplete
 */
function PlacesSearch({
  placeholder = 'Nhập tên địa điểm (vd: Bến Thành, Bitexco)',
  onPlaceSelected,
  disabled = false,
  value = '',
  showMapSelect = false,
  onMapSelectClick,
}) {
  const [searchInput, setSearchInput] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    setSearchInput(value);
  }, [value]);

  // Handle input change with debouncing
  const handleInputChange = useCallback(
    (e) => {
      const val = e.target.value;
      setSearchInput(val);
      setShowSuggestions(true);

      // Clear previous timeout
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      // Debounce search
      if (val.trim().length >= 2) {
        setIsSearching(true);

        searchTimeoutRef.current = setTimeout(async () => {
          const results = await searchPlaces(val);
          setSuggestions(results);
          setIsSearching(false);
        }, 500);
      } else {
        setSuggestions([]);
        setIsSearching(false);
      }
    },
    [],
  );

  // Handle suggestion click
  const handleSuggestionClick = useCallback(
    (suggestion) => {
      setSearchInput(suggestion.name);
      setShowSuggestions(false);
      onPlaceSelected?.(suggestion);
    },
    [onPlaceSelected],
  );

  // Handle focus
  const handleFocus = useCallback(() => {
    if (searchInput.trim().length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  }, [searchInput, suggestions]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target) && inputRef.current && !inputRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="places-search-container">
      <div className="places-search-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={searchInput}
          onChange={handleInputChange}
          onFocus={handleFocus}
          disabled={disabled}
          className="places-search-input"
          autoComplete="off"
        />
        {isSearching && <span className="places-search-loading">⌛</span>}
        {showMapSelect && (
          <button
            type="button"
            className="places-map-select-btn"
            onClick={onMapSelectClick}
            disabled={disabled}
            title="Chọn điểm từ bản đồ"
          >
            📍
          </button>
        )}
      </div>

      {showSuggestions && searchInput.trim().length >= 2 && suggestions.length > 0 && (
        <div ref={suggestionsRef} className="places-suggestions-dropdown">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="places-suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSuggestionClick(suggestion);
                }
              }}
            >
              <div className="places-suggestion-name">{suggestion.name}</div>
              {suggestion.address && (
                <div className="places-suggestion-address">
                  {suggestion.address.city || suggestion.address.province || suggestion.address.country}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PlacesSearch;
