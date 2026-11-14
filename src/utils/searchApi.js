import axios from "axios";

const client = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 12000,
});

client.interceptors.request.use((config) => {
  const token = import.meta.env.VITE_APP_TMDB_TOKEN;
  if (!token) throw new Error("TMDB token is not configured");
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function searchTitles(query, page = 1, signal, type = "all") {
  const endpoint = type === "movie" ? "/search/movie" : type === "tv" ? "/search/tv" : "/search/multi";
  const { data } = await client.get(endpoint, {
    params: { query, page, include_adult: false },
    signal,
  });
  if (!Array.isArray(data?.results)) throw new Error("Invalid TMDB response");
  return {
    results: data.results
      .filter((item) => type !== "all" || item.media_type === "movie" || item.media_type === "tv")
      .map((item) => ({ ...item, media_type: type === "all" ? item.media_type : type })),
    page: data.page,
    totalPages: Math.min(data.total_pages || 1, 500),
    totalResults: data.total_results || 0,
  };
}
