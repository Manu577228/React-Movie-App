import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchTitles } from "../../utils/searchApi";

export default function SearchBox() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setBusy(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      try {
        const data = await searchTitles(term, 1, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestions(data.results.slice(0, 6));
          setOpen(true);
          setActiveIndex(-1);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setOpen(false);
        }
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function onPointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function submit(event) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setOpen(false);
    navigate(`/search/${encodeURIComponent(term)}`);
  }

  function choose(item) {
    setOpen(false);
    navigate(`/${item.media_type}/${item.id}`);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    } else if (open && suggestions.length && event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (open && suggestions.length && event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (open && activeIndex >= 0 && event.key === "Enter") {
      event.preventDefault();
      choose(suggestions[activeIndex]);
    }
  }

  return (
    <div className="searchBox" ref={containerRef}>
      <form className="searchInput" onSubmit={submit} role="search">
        <input
          aria-label="Search movies and TV shows"
          aria-autocomplete="list"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="movie-search-suggestions"
          aria-activedescendant={activeIndex >= 0 && open ? `movie-suggestion-${activeIndex}` : undefined}
          autoComplete="off"
          type="search"
          placeholder="Search movies and TV shows..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" disabled={!query.trim()}>Search</button>
      </form>
      {busy && <span className="searchBusy" role="status">Finding suggestions...</span>}
      {open && suggestions.length > 0 && (
        <ul id="movie-search-suggestions" className="searchSuggestions" role="listbox" aria-label="Suggestions">
          {suggestions.map((item, i) => (
            <li key={`${item.media_type}-${item.id}`} id={`movie-suggestion-${i}`} role="option" aria-selected={i === activeIndex}>
              <button type="button" className={i === activeIndex ? "active" : ""} onClick={() => choose(item)}>
                <span>{item.title || item.name}</span>
                <small>{item.media_type === "movie" ? "Movie" : "TV show"}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
