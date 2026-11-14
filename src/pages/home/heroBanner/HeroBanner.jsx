
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

import useFetch from "../../../hooks/useFetch";
import Img from "../../../components/lazyLoadImage/Img";
import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import TrieSearch from "../../../components/trieSearch/TrieSearch";

import "./style.scss";

function HeroBanner() {
  const [background, setBackground] = useState("");

  const { url } = useSelector((state) => state.home);
  const { data, loading } = useFetch("/movie/upcoming");

  useEffect(() => {
    const movies = data?.results;

    if (!movies?.length || !url?.backdrop) return;

    const randomIndex = Math.floor(
      Math.random() * movies.length
    );

    const backdropPath = movies[randomIndex]?.backdrop_path;

    if (backdropPath) {
      setBackground(url.backdrop + backdropPath);
    }
  }, [data, url?.backdrop]);

  return (
    <div className="heroBanner">
      {!loading && background && (
        <div className="backdrop-img">
          <Img src={background} />
        </div>
      )}

      <div className="opacity-layer"></div>

      <ContentWrapper>
        <div className="heroBannerContent">
          <span className="title">Welcome!</span>

          <span className="subTitle">
            Your Favourite movies, TV shows and People
            to Discover. Explore now.
          </span>

          <TrieSearch />
        </div>
      </ContentWrapper>
    </div>
  );
}

export default HeroBanner;
