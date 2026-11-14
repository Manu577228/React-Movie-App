<div align="center">

# 🎬 React Movie App

### Discover movies and TV shows with intelligent search, Trie-based autocomplete, and LRU caching

<p>
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img alt="Redux Toolkit" src="https://img.shields.io/badge/Redux_Toolkit-State-764ABC?style=for-the-badge&logo=redux&logoColor=white" />
  <img alt="React Router" src="https://img.shields.io/badge/React_Router-Navigation-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" />
</p>
<p>
  <img alt="SCSS" src="https://img.shields.io/badge/SCSS-Styling-CC6699?style=for-the-badge&logo=sass&logoColor=white" />
  <img alt="Axios" src="https://img.shields.io/badge/Axios-HTTP-5A29E4?style=for-the-badge&logo=axios&logoColor=white" />
  <img alt="TMDB" src="https://img.shields.io/badge/TMDB-API-01B4E4?style=for-the-badge&logo=themoviedatabase&logoColor=white" />
  <img alt="Architecture" src="https://img.shields.io/badge/Architecture-Frontend_Only_SPA-black?style=for-the-badge" />
</p>

**A hybrid search engine for the browser, built with a custom Trie, a custom LRU cache, debounced requests, and request cancellation.**

[Features](#-features) •
[Architecture](#-search-system-architecture) •
[DSA](#-data-structures--algorithms) •
[Getting Started](#-getting-started) •
[Testing](#-testing-the-search-system) •
[Roadmap](#-roadmap)

</div>

---

## 📖 Overview

**React Movie App** is a responsive movie and TV discovery application built with **React, Redux Toolkit, React Router, and the TMDB API**. It pairs a modern entertainment-browsing experience with practical data structures and frontend performance engineering.

Most movie search interfaces rely entirely on API calls. This project takes a different approach: a **hybrid search architecture** that combines

| Layer | Role |
|---|---|
| 🌳 **Trie (Prefix Tree)** | Instant prefix suggestions from titles already indexed |
| ⚡ **LRU Cache** | Reuses completed searches and keeps memory bounded |
| ⏱️ **Debounced TMDB requests** | Discovers new titles without a request on every keystroke |

The project is entirely frontend-based and shows how algorithmic thinking improves real user interfaces.

> **The engineering question behind this project:**
> *How can an API-powered search feel faster, send fewer requests, and keep browser memory bounded?*

---

## 🧩 At a Glance

| | |
|---|---|
| 🔍 **Search** | Movies and TV shows, with filters, pagination, and shareable URLs |
| 🌳 **Autocomplete** | Custom Trie, case-insensitive prefix matching |
| ⚡ **Caching** | Query LRU (100) and Movie LRU (500), built on `Map` |
| ⏱️ **Debounce** | 300 ms interval with `AbortController` cancellation |
| ⌨️ **Accessibility** | Keyboard navigation and ARIA autocomplete semantics |
| 📱 **UI** | Responsive SCSS, lazy-loaded images, loading/error/empty states |
| 🧱 **Backend** | None. Frontend-only SPA |

---

## ✨ Features

### 🔍 Intelligent Movie & TV Show Search

Search the TMDB catalog from an intuitive interface.

- Search directly from the homepage via the **Enter** key or the **Search** button
- Dedicated, paginated search results pages
- Filter by **All**, **Movies**, or **TV Shows**
- Posters, titles, release years, and ratings on every result
- Open individual movie and TV show detail pages
- **Shareable URLs** that preserve the query and filters

```text
/search/Interstellar
/search/Interstellar?type=movie
/search/Interstellar?page=2
```

Queries are URL-encoded, so titles with spaces and special characters work correctly.

---

### 🌳 Trie-Based Autocomplete

A custom **Trie (Prefix Tree)** powers efficient, character-by-character title suggestions.

A Trie organizes strings by shared prefixes. Instead of scanning every cached title on each keystroke, the application walks only the relevant prefix path.

```text
                  ROOT
                    |
                    I
                    |
                    N
                  /   \
                 T     C
                 |     |
                 E     E
                 |     |
                 R     P
                 |     |
                ...   ...
                 |     |
           Interstellar Inception
```

When a user types `Inter`, matching cached titles are retrieved without scanning the entire collection.

**Implementation highlights**

- ✅ Custom Trie implementation in JavaScript
- ✅ Case-insensitive prefix matching
- ✅ Duplicate prevention using unique movie/TV identifiers
- ✅ Up to **8 stored suggestions** per prefix node
- ✅ Immediate suggestions from previously indexed titles
- ✅ Trie rebuilding to reflect movie-cache eviction

The Trie runs entirely in the browser with no backend service.

---

### ⚡ LRU Caching for Search Optimization

A custom **Least Recently Used (LRU) Cache**, built on JavaScript's `Map`, retains recently accessed entries and evicts the least recently used entry when capacity is exceeded.

The search system maintains **two independent caches**:

| Cache | Capacity | Responsibility |
|---|---:|---|
| **Query LRU Cache** | 100 queries | Stores completed autocomplete search responses |
| **Movie LRU Cache** | 500 movies | Stores movie and TV records indexed by the Trie |

**How it works**

1. The user enters a search query.
2. The application checks the **query LRU cache**.
3. **Cache hit:** cached suggestions are displayed with no autocomplete API request.
4. **Cache miss:** the Trie supplies any available prefix matches.
5. After the debounce interval, fresh results are requested from TMDB.
6. Returned results update the caches and the Trie.
7. When capacity is exceeded, the least recently used entry is evicted.

> 💡 The design separates **completed API responses** from **partial prefix matches**, so a Trie match is never mistaken for a complete TMDB search result.

---

### ⏱️ Debounced API Requests

Autocomplete requests use a **300 ms debounce interval**. Instead of firing a request after every keystroke, the app waits for the user to pause.

`AbortController` cancels obsolete requests when the query changes or the component unmounts, so stale responses cannot overwrite newer suggestions.

---

### ⌨️ Keyboard-Accessible Autocomplete

| Key | Action |
|---|---|
| <kbd>↓</kbd> Arrow Down | Highlight the next suggestion |
| <kbd>↑</kbd> Arrow Up | Highlight the previous suggestion |
| <kbd>Enter</kbd> | Open the selected suggestion, or submit the search |
| <kbd>Esc</kbd> | Close the suggestions dropdown |

Suggestions show posters, titles, release years, and media types. The interface includes ARIA attributes for autocomplete and suggestion-list semantics.

---

### 🎥 Movie & TV Show Discovery

| Section | What you get |
|---|---|
| 🔥 **Trending** | Currently trending titles |
| 🌟 **Popular** | Popular movies and television shows |
| 🏆 **Top Rated** | Highly rated content |
| 📄 **Details** | Detailed information for individual titles |
| 🎭 **Cast** | Cast information |
| 🎞️ **Videos & Trailers** | Available video content |
| 🔗 **Similar Titles** | Related entertainment |
| 💡 **Recommendations** | TMDB-provided recommendations |

---

### 📱 Responsive User Interface

- Responsive layouts for desktop and mobile
- Cinematic homepage hero banner with dynamic backdrop imagery
- Movie poster cards with **lazy-loaded images** and fallback posters
- Loading, error, and empty search states
- Responsive search result grids
- SCSS-based styling

<!--
SCREENSHOTS: add images to docs/screenshots/ and uncomment this section.

## 🖼️ Screenshots

| Home | Autocomplete |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Autocomplete](docs/screenshots/autocomplete.png) |

| Search Results | Details |
|---|---|
| ![Search](docs/screenshots/search.png) | ![Details](docs/screenshots/details.png) |
-->

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | Component-based frontend development |
| **JavaScript (ES6+)** | Application logic and algorithms |
| **Vite** | Development server and production bundling |
| **Redux Toolkit** | Shared application state |
| **React Router** | Client-side navigation |
| **Axios** | HTTP requests |
| **TMDB API** | Movie and TV show data |
| **SCSS** | Component styling and responsive design |
| **Trie** | Efficient cached prefix matching |
| **LRU Cache** | Bounded, recency-based caching |
| **AbortController** | Request cancellation |
| **React Hooks** | State, effects, and persistent references |

**Architecture:** Frontend-only Single Page Application (SPA). No custom backend or database required.

---

## 🧠 Search System Architecture

The autocomplete system combines three complementary mechanisms:

1. **LRU Query Cache** reuses completed searches.
2. **Trie** retrieves locally indexed prefix matches.
3. **TMDB API** discovers titles that are not yet cached.

### Search Flow

```mermaid
flowchart TD
    A([User types a query]) --> B[Normalize search text]
    B --> C{Query LRU cache}

    C -->|Cache hit| D[Retrieve cached results]
    C -->|Cache miss| E[Search local Trie]

    E --> F[Show prefix matches immediately]
    F --> G[Debounce 300 ms]
    G --> H[(TMDB API)]
    H --> I[Process results]
    I --> J[Update Movie LRU]
    J --> K[Rebuild Trie]
    K --> L[Update Query LRU]

    D --> M[/Autocomplete dropdown/]
    L --> M
    M --> N([Movie / TV details])

    style C fill:#fff3cd,stroke:#b8860b,color:#000
    style H fill:#d1ecf1,stroke:#0c5460,color:#000
    style M fill:#d4edda,stroke:#155724,color:#000
```

### Why a Hybrid Architecture?

A Trie is efficient for titles that have already been indexed, but it cannot discover titles the application has never fetched. The TMDB API provides access to a much larger catalog, while the Trie improves responsiveness for locally available titles. The LRU cache complements both by preventing repeated autocomplete requests and limiting retained data.

| Concern | Handled by |
|---|---|
| Instant feedback | Trie |
| Catalog coverage | TMDB API |
| Redundant requests | LRU query cache + debounce |
| Stale responses | `AbortController` |
| Memory growth | Bounded LRU caches |

Together they balance **responsiveness, memory usage, and network efficiency**.

---

## 📊 Data Structures & Algorithms

### 1. Trie (Prefix Tree)

The Trie stores movie titles character by character. Each node maintains a map of child characters and a bounded list of matching movie records.

| Operation | Complexity |
|---|---|
| Insert a title | `O(L)` |
| Find a prefix | `O(P)` |
| Retrieve cached suggestions | `O(P + K)` |
| Rebuild the Trie | `O(ΣL)` |

<sub>`L` = title length · `P` = search prefix length · `K` = returned suggestions (capped at 8) · `ΣL` = combined length of indexed titles</sub>

The Trie enables prefix lookup without a full linear scan of cached movie records.

### 2. Least Recently Used Cache

The LRU cache uses a JavaScript `Map`, whose iteration order reflects insertion order. On access, an entry is retrieved, removed from its position, and reinserted as the most recently used. When capacity is exceeded, the oldest entry is evicted.

| Operation | Average Complexity |
|---|---|
| Get | `O(1)` |
| Put | `O(1)` |
| Delete | `O(1)` |
| Evict least recently used | `O(1)` |

### 3. Debouncing

Delays API execution until the user stops typing for a short interval, preventing an immediate network request for every intermediate query.

### 4. Request Cancellation

`AbortController` cancels outdated requests, preventing responses from obsolete queries from replacing suggestions for a newer one.

### 5. Cache Eviction and Trie Synchronization

When the movie cache reaches capacity, older records are evicted and the Trie is rebuilt from the retained records so its prefix index reflects the active cache.

This is a deliberate engineering trade-off:

- ✅ Rebuilding is straightforward and keeps the index consistent
- ⚠️ Rebuilding has a computational cost
- ✅ The movie cache is bounded to 500 entries, limiting the work

A more advanced implementation could support incremental Trie deletion to avoid rebuilding the full index.

---

## 📁 Project Structure

```text
React-Movie-App/
│
├── public/
│
├── src/
│   ├── assets/
│   │   └── no-poster.png
│   │
│   ├── components/
│   │   ├── carousel/
│   │   ├── contentWrapper/
│   │   ├── header/
│   │   ├── footer/
│   │   ├── lazyLoadImage/
│   │   └── trieSearch/
│   │       ├── TrieSearch.jsx
│   │       └── style.scss
│   │
│   ├── hooks/
│   │   └── useFetch.jsx
│   │
│   ├── pages/
│   │   ├── home/
│   │   │   ├── Home.jsx
│   │   │   └── heroBanner/
│   │   │       ├── HeroBanner.jsx
│   │   │       └── style.scss
│   │   ├── search/
│   │   │   ├── SearchResults.jsx
│   │   │   └── style.scss
│   │   ├── details/
│   │   └── 404/
│   │
│   ├── store/
│   │   └── homeSlice.js
│   │
│   ├── utils/
│   │   ├── api.js
│   │   ├── searchApi.js
│   │   ├── Trie.js
│   │   └── LRUCache.js
│   │
│   ├── App.jsx
│   └── index.scss
│
├── .env
├── package.json
└── README.md
```

### Important Files

| File | Responsibility |
|---|---|
| `Trie.js` | Trie insertion, prefix search, and rebuilding |
| `LRUCache.js` | Generic LRU cache implementation |
| `TrieSearch.jsx` | Autocomplete UI, cache coordination, keyboard navigation |
| `searchApi.js` | TMDB search requests and response normalization |
| `api.js` | Shared API requests for existing application features |
| `SearchResults.jsx` | Search result display, filtering, and pagination |
| `HeroBanner.jsx` | Homepage hero section and search integration |
| `App.jsx` | Application routing and initial API configuration |
| `homeSlice.js` | Shared Redux state for image URLs and genres |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) and npm
- Git
- A code editor such as Visual Studio Code
- A TMDB account with an **API Read Access Token**

### 1. Clone the repository

```bash
git clone https://github.com/Manu577228/React-Movie-App.git
cd React-Movie-App
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure TMDB authentication

Create a `.env` file in the project root:

```env
VITE_APP_TMDB_TOKEN=your_tmdb_read_access_token
```

Get your token from the [TMDB API settings](https://www.themoviedb.org/settings/api).

> [!IMPORTANT]
> - Use the TMDB **API Read Access Token**.
> - Restart the Vite dev server after changing environment variables.
> - Never commit real API credentials to Git.
> - Variables prefixed with `VITE_` are exposed to client-side code, so a frontend-only app cannot keep this token secret from users.

For production, configure the variable through your hosting platform and review TMDB's API usage and attribution requirements before publishing.

### 4. Start the development server

```bash
npm run dev
```

Open the address printed by Vite, typically `http://localhost:5173`.

### 5. Create a production build

```bash
npm run build
```

Vite generates production assets in the `dist` directory.

---

## 🧪 Testing the Search System

<details>
<summary><b>Test 1: Standard search</b></summary>

1. Open the homepage.
2. Type `Interstellar`.
3. Click Search or press Enter.
4. Verify navigation to `/search/Interstellar`.
5. Confirm matching movies and TV shows appear.

</details>

<details>
<summary><b>Test 2: Trie autocomplete</b></summary>

1. Type `Inter`.
2. Wait for suggestions to appear.
3. Modify the query to another prefix of a previously fetched title.
4. Confirm cached prefix suggestions appear immediately.

</details>

<details>
<summary><b>Test 3: LRU query cache</b></summary>

1. Open browser Developer Tools and select the **Network** tab.
2. Search for a query and let the autocomplete request finish.
3. Change the query, then return to the previously completed query.
4. Verify the autocomplete reuses the cached result without another request for that query.

> The dedicated search results page may still make its own TMDB request. The LRU query cache applies to the autocomplete component.

</details>

<details>
<summary><b>Test 4: Keyboard navigation</b></summary>

- <kbd>↓</kbd> selects a suggestion
- <kbd>↑</kbd> moves to the previous suggestion
- <kbd>Enter</kbd> opens the selected title
- <kbd>Esc</kbd> dismisses the dropdown

</details>

<details>
<summary><b>Test 5: Search filters</b></summary>

Search for a title and switch between **All**, **Movies**, and **TV Shows**. Verify the results match the selected category.

</details>

<details>
<summary><b>Test 6: Pagination</b></summary>

Navigate between result pages using Previous and Next.

</details>

<details>
<summary><b>Test 7: Responsive layout</b></summary>

Test at different viewport sizes and verify that movie cards, search controls, and autocomplete suggestions remain usable.

</details>

---

## ⚙️ Performance Considerations

| Optimization | Benefit |
|---|---|
| Trie prefix indexing | Efficient lookup of cached title prefixes |
| LRU query caching | Avoids repeated completed autocomplete requests |
| Bounded movie cache | Limits the number of retained movie records |
| Debouncing | Reduces requests during continuous typing |
| `AbortController` | Cancels obsolete autocomplete requests |
| Lazy-loaded images | Defers image loading until needed |
| Pagination | Avoids rendering an entire result set at once |
| React `useRef` | Preserves cache instances without re-rendering on every mutation |

### Trade-offs

| # | Trade-off | Detail |
|---|---|---|
| 1 | **Cache scope** | Caches live in browser memory for the lifetime of the mounted autocomplete component and are not persisted across full page refreshes. |
| 2 | **Trie limitations** | The Trie provides prefix matches for cached titles, not full-text search across the TMDB catalog. |
| 3 | **TMDB dependency** | New search results require connectivity and successful TMDB responses. |
| 4 | **Trie rebuild cost** | The Trie is rebuilt after fresh results update the movie cache, which keeps it consistent with evictions but adds processing. |
| 5 | **Cache freshness** | Cached query responses have no time-to-live (TTL), so a response may stay unchanged until eviction or remounting. |

These trade-offs are intentional and are the starting points for the roadmap below.

---

## 🔐 Security & API Considerations

This is a frontend-only application, and the TMDB token is used by browser-side JavaScript, so it should not be treated as a private server-side secret.

- Do not commit `.env` files containing credentials
- Use a separate TMDB token where appropriate
- Follow TMDB's API terms and attribution requirements
- Avoid storing sensitive user information in browser storage
- Handle failed requests and unexpected API responses gracefully

A backend proxy would be required for genuinely secret credentials, but that is outside the scope of this frontend-focused project.

---

## 📚 Engineering Concepts Demonstrated

| Area | Concepts |
|---|---|
| **Frontend Development** | Functional components, Hooks, component composition, Redux Toolkit, client-side routing, responsive SCSS, accessibility fundamentals |
| **Data Structures & Algorithms** | Trie, LRU cache, hash-based lookup, deduplication with Sets, cache eviction policies, time and space complexity analysis |
| **API & Async Programming** | REST integration, Axios, Promises and async/await, debouncing, request cancellation, loading and error handling |
| **Frontend Performance** | In-memory caching, bounded data structures, avoiding redundant requests, lazy loading, responsive interactions |

---

## 🔮 Roadmap

The following are potential enhancements, **not features claimed as implemented**.

- [ ] Incremental Trie deletion instead of full rebuilding
- [ ] TTL-based cache expiration
- [ ] Cache hit/miss metrics and performance benchmarking
- [ ] Request deduplication for simultaneous identical searches
- [ ] Recent search history
- [ ] Favorites and watchlists using browser storage
- [ ] Advanced discovery filters
- [ ] Automated unit and integration tests
- [ ] Improved autocomplete accessibility and focus management

---

## 🌟 What Makes This Project Different?

Many movie discovery projects focus on consuming an API and displaying results. This one implements **custom data structures inside a real React application**:

- 🌳 A **Trie** for cached prefix lookup
- ⚡ An **LRU query cache** for completed search responses
- 🗂️ An **LRU movie cache** for bounded title storage
- ⏱️ **Debounced requests** for efficient network usage
- 🔀 A **hybrid API-and-local-search** architecture
- ⌨️ **Keyboard-friendly** autocomplete interactions

The result demonstrates both **user-facing functionality** and **underlying engineering design**.

---

## 👨‍💻 Author

**Manu Bharadwaj**
Software Engineer · Full-Stack Development · Data Structures & Algorithms

[![GitHub](https://img.shields.io/badge/GitHub-Manu577228-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Manu577228)
[![Repository](https://img.shields.io/badge/Repo-React--Movie--App-blue?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Manu577228/React-Movie-App)

---

## 🙏 Acknowledgements

Movie and television data is provided by [The Movie Database (TMDB)](https://www.themoviedb.org/).

*This product uses the TMDB API but is not endorsed or certified by TMDB.*

---

<div align="center">

**Built with React, powered by TMDB, optimized with Trie and LRU caching.**

⭐ If you find this project interesting, consider starring the repository!

</div>
