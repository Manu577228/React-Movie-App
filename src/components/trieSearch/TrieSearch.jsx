
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Trie from "../../utils/Trie";
import LRUCache from "../../utils/LRUCache";
import { searchTitles } from "../../utils/searchApi";
import PosterFallback from "../../assets/no-poster.png";

import "./style.scss";

const MAX_SUGGESTIONS = 8;
const MAX_QUERY_CACHE = 100;
const MAX_MOVIE_CACHE = 500;
const DEBOUNCE_MS = 300;

function TrieSearch() {
  const navigate = useNavigate();
  const { url } = useSelector((state) => state.home);

  const trieRef = useRef(new Trie(MAX_SUGGESTIONS));
  const queryCacheRef = useRef(
    new LRUCache(MAX_QUERY_CACHE)
  );
  const movieCacheRef = useRef(
    new LRUCache(MAX_MOVIE_CACHE)
  );

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    if (!isOpen || normalizedQuery.length < 2) {
      setLoading(false);
      setError(false);
      return;
    }

    // Completed API results are stored separately
    // from partial Trie suggestions.
    const cachedResponse =
      queryCacheRef.current.get(normalizedQuery);

    if (cachedResponse !== undefined) {
      setSuggestions(cachedResponse);
      setActiveIndex(-1);
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();

    const cachedPrefixMatches =
      trieRef.current.search(normalizedQuery);

    setSuggestions(cachedPrefixMatches);
    setActiveIndex(-1);
    setError(false);

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const data = await searchTitles(
          normalizedQuery,
          1,
          controller.signal,
          "all"
        );

        if (controller.signal.aborted) return;

        const results = data.results.filter(
          (item) =>
            (item.media_type === "movie" ||
              item.media_type === "tv") &&
            (item.title || item.name)
        );

        // Store fetched movies in an LRU cache.
        // Map eviction keeps the number of movies bounded.
        for (const item of results) {
          const key = `${item.media_type}-${item.id}`;
          movieCacheRef.current.put(key, item);
        }

        // Rebuild the Trie so evicted titles disappear
        // from the prefix index.
        trieRef.current.rebuild(
          movieCacheRef.current.cache.values()
        );

        // Merge fresh API results with local prefix matches.
        const prefixMatches =
          trieRef.current.search(normalizedQuery);

        const unique = [];
        const seen = new Set();

        for (const item of [...prefixMatches, ...results]) {
          const key = `${item.media_type}-${item.id}`;

          if (seen.has(key)) continue;

          seen.add(key);
          unique.push(item);

          if (unique.length >= MAX_SUGGESTIONS) {
            break;
          }
        }

        // This entry represents a completed API lookup.
        queryCacheRef.current.put(
          normalizedQuery,
          unique
        );

        setSuggestions(unique);
        setActiveIndex(-1);
        setError(false);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Autocomplete error:", err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedQuery, isOpen]);

  const handleChange = (event) => {
    const value = event.target.value;
    const term = value.trim().toLowerCase();

    setQuery(value);
    setActiveIndex(-1);
    setIsOpen(true);
    setError(false);

    if (term.length < 2) {
      setSuggestions([]);
      return;
    }

    const cachedResponse =
      queryCacheRef.current.get(term);

    if (cachedResponse !== undefined) {
      setSuggestions(cachedResponse);
      return;
    }

    setSuggestions(trieRef.current.search(term));
  };

  const openDetails = (item) => {
    setIsOpen(false);
    setActiveIndex(-1);
    setSuggestions([]);

    navigate(`/${item.media_type}/${item.id}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      isOpen &&
      activeIndex >= 0 &&
      suggestions[activeIndex]
    ) {
      openDetails(suggestions[activeIndex]);
      return;
    }

    const term = query.trim();

    if (!term) return;

    setIsOpen(false);
    setActiveIndex(-1);

    navigate(`/search/${encodeURIComponent(term)}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        Math.min(current + 1, suggestions.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        Math.max(current - 1, -1)
      );
    }
  };

  const posterBase =
    url?.poster || "https://image.tmdb.org/t/p/w500";

  const showDropdown =
    isOpen && normalizedQuery.length >= 2;

  return (
    <div className="trieSearch">
      <form
        className="searchInput"
        role="search"
        onSubmit={handleSubmit}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget
            )
          ) {
            setIsOpen(false);
          }
        }}
      >
        <input
          type="search"
          value={query}
          onChange={handleChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search movies or TV shows..."
          aria-label="Search movies and TV shows"
          aria-autocomplete="list"
          aria-expanded={
            showDropdown && suggestions.length > 0
          }
          aria-controls="movie-suggestions"
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `movie-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
        />

        <button type="submit">Search</button>
      </form>

      {showDropdown && (
        <div
          className="trieSuggestions"
          id="movie-suggestions"
          role="listbox"
          aria-label="Movie suggestions"
        >
          {suggestions.map((item, index) => (
            <div
              key={`${item.media_type}-${item.id}`}
              id={`movie-option-${index}`}
              role="option"
              aria-selected={activeIndex === index}
              className={`trieSuggestion ${
                activeIndex === index ? "active" : ""
              }`}
              onMouseDown={(event) =>
                event.preventDefault()
              }
              onClick={() => openDetails(item)}
            >
              <img
                src={
                  item.poster_path
                    ? `${posterBase}${item.poster_path}`
                    : PosterFallback
                }
                alt=""
                loading="lazy"
              />

              <div className="suggestionInfo">
                <strong>
                  {item.title || item.name}
                </strong>

                <span>
                  {(
                    item.release_date ||
                    item.first_air_date ||
                    ""
                  ).slice(0, 4) || "Year unknown"}
                  {" · "}
                  {item.media_type === "movie"
                    ? "Movie"
                    : "TV Show"}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <p className="suggestionStatus" role="status">
              Searching TMDB...
            </p>
          )}

          {error && (
            <p className="suggestionStatus" role="alert">
              Could not load fresh suggestions.
            </p>
          )}

          {!loading &&
            !error &&
            suggestions.length === 0 && (
              <p className="suggestionStatus">
                No suggestions found
              </p>
            )}
        </div>
      )}
    </div>
  );
}

export default TrieSearch;
