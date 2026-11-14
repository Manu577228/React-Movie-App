
import { useEffect } from "react";
import fetchDataFromApi from "./utils/api";
import { useSelector, useDispatch } from "react-redux";
import { getApiConfiguration, getGenres } from "./store/homeSlice";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import Home from "./pages/home/Home";
import Details from "./pages/details/Details";
import SearchResults from "./pages/search/SearchResults";
import PageNotFound from "./pages/404/PageNotFound";

function App() {
  const dispatch = useDispatch();
  const { url } = useSelector((state) => state.home);

  useEffect(() => {
    fetchApiConfig();
    genresCall();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchApiConfig = () => {
    fetchDataFromApi("/configuration")
      .then((res) => {
        if (!res?.images?.secure_base_url) {
          throw new Error("Failed to load TMDB configuration");
        }

        const url = {
          backdrop: res.images.secure_base_url + "original",
          poster: res.images.secure_base_url + "original",
          profile: res.images.secure_base_url + "original",
        };

        dispatch(getApiConfiguration(url));
      })
      .catch((err) => {
        console.error("TMDB configuration error:", err);
      });
  };

  const genresCall = async () => {
    try {
      const endPoints = ["tv", "movie"];
      const allGenres = {};

      const data = await Promise.all(
        endPoints.map((type) =>
          fetchDataFromApi(`/genre/${type}/list`)
        )
      );

      data.forEach((response) => {
        if (!Array.isArray(response?.genres)) {
          throw new Error("Failed to load TMDB genres");
        }

        response.genres.forEach((item) => {
          allGenres[item.id] = item;
        });
      });

      dispatch(getGenres(allGenres));
    } catch (err) {
      console.error("TMDB genres error:", err);
    }
  };

  return (
    <Router>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/search/:query"
          element={<SearchResults />}
        />

        <Route
          path="/:mediaType/:id"
          element={<Details />}
        />

        <Route
          path="*"
          element={<PageNotFound />}
        />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
