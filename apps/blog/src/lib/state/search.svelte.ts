import type { Post, SearchState } from "../types";
import { searchPosts } from "../utils/search";

function createSearchState() {
  let state = $state<SearchState>({
    query: "",
    isActive: false,
    results: [],
    totalMatches: 0,
  });

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  return {
    get query() {
      return state.query;
    },
    set query(value: string) {
      state.query = value;
    },
    get isActive() {
      return state.isActive;
    },
    set isActive(value: boolean) {
      state.isActive = value;
    },
    get results() {
      return state.results;
    },
    get totalMatches() {
      return state.totalMatches;
    },

    search(posts: Post[], debounce = 300) {
      if (debounceTimer) clearTimeout(debounceTimer);

      if (!state.query.trim()) {
        state.results = [];
        state.totalMatches = 0;
        return;
      }

      debounceTimer = setTimeout(() => {
        const results = searchPosts(posts, state.query);
        state.results = results;
        state.totalMatches = results.reduce((sum, r) => sum + r.matchCount, 0);
      }, debounce);
    },
  };
}

export const searchState = createSearchState();
