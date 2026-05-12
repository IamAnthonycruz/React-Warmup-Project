import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { GitHubUser, UserSearchResponse } from '../types/github'

async function searchUsers(query: string): Promise<GitHubUser[]> {
  const { data } = await api.get<UserSearchResponse>('/search/users', {
    params: { q: query, per_page: 20 },
  })
  return data.items
}

/**
 * Fetches GitHub users matching `query`.
 * Pass the *debounced* query in — this hook doesn't debounce itself.
 *
 * `enabled` gates the request: with an empty query there's nothing to
 * search, so we don't fire a call (and TanStack Query stays in a
 * non-loading idle state). This is what lets SearchPage distinguish
 * "you haven't typed anything" from "loading".
 */
export function useUserSearch(query: string) {
  return useQuery({
    queryKey: ['user-search', query],
    queryFn: () => searchUsers(query),
    enabled: query.trim().length > 0,
  })
}
