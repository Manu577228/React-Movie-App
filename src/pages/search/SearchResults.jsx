import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import Img from "../../components/lazyLoadImage/Img";
import PosterFallback from "../../assets/no-poster.png";
import { searchTitles } from "../../utils/searchApi";
import "./style.scss";

export default function SearchResults() {
  const { query = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const pageParam = Number(params.get("page"));
  const page = Number.isInteger(pageParam) && pageParam >= 1 && pageParam <= 500 ? pageParam : 1;
  const filter = ["all", "movie", "tv"].includes(params.get("type")) ? params.get("type") || "all" : "all";
  const { url } = useSelector((state) => state.home);
  const [state, setState] = useState({ status: "loading", results: [], totalPages: 1, totalResults: 0 });
  const [retry, setRetry] = useState(0);
  const term = query.trim();

  useEffect(() => {
    const controller = new AbortController();
    if (!term) {
      setState({ status: "empty", results: [], totalPages: 1, totalResults: 0 });
      return () => controller.abort();
    }
    setState((previous) => ({ ...previous, status: "loading", results: [] }));
    searchTitles(term, page, controller.signal, filter)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "success", ...data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error", results: [], totalPages: 1, totalResults: 0 });
      });
    return () => controller.abort();
  }, [term, page, filter, retry]);

  function changeParams(next) {
    const updated = new URLSearchParams(params);
    Object.entries(next).forEach(([key, value]) => {
      if (value == null || value === "all" || (key === "page" && value === 1)) updated.delete(key);
      else updated.set(key, String(value));
    });
    setParams(updated);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const results = state.results;
  const posterBase = url.poster || "https://image.tmdb.org/t/p/w500";
  return (
    <main className="searchResultsPage">
      <ContentWrapper>
        <h1>Search results for “{term}”</h1>
        <div className="searchFilters" aria-label="Result type">
          {[["all", "All"], ["movie", "Movies"], ["tv", "TV shows"]].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => changeParams({ type: value, page: 1 })}>{label}</button>
          ))}
        </div>
        {state.status === "loading" && <p role="status">Loading results...</p>}
        {state.status === "error" && <div role="alert"><p>Search could not be loaded. Please try again.</p><button onClick={() => setRetry((r) => r + 1)}>Retry</button></div>}
        {state.status === "empty" && <p>Enter a title to search.</p>}
        {state.status === "success" && (
          <>
            {results.length === 0 ? <p>No {filter === "all" ? "movies or TV shows" : filter === "movie" ? "movies" : "TV shows"} found. Try another query or filter.</p> : (
              <div className="searchResultsGrid">
                {results.map((item) => (
                  <Link key={`${item.media_type}-${item.id}`} className="searchMovieCard" to={`/${item.media_type}/${item.id}`}>
                    <div className="poster"><Img src={item.poster_path ? `${posterBase}${item.poster_path}` : PosterFallback} /></div>
                    <h2>{item.title || item.name}</h2>
                    <p>{(item.release_date || item.first_air_date || "").slice(0, 4) || "Year unknown"} · {item.media_type === "movie" ? "Movie" : "TV show"}</p>
                    {typeof item.vote_average === "number" && <p>Rating: {item.vote_average.toFixed(1)}/10</p>}
                  </Link>
                ))}
              </div>
            )}
            <nav className="searchPagination" aria-label="Search result pages">
              <button disabled={page <= 1} onClick={() => changeParams({ page: page - 1 })}>Previous</button>
              <span>Page {page} of {state.totalPages}</span>
              <button disabled={page >= state.totalPages} onClick={() => changeParams({ page: page + 1 })}>Next</button>
            </nav>
          </>
        )}
      </ContentWrapper>
    </main>
  );
}
