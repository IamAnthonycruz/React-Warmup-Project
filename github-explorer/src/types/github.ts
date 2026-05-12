// Shape of a single user in the GitHub /search/users response.
// Reference: https://docs.github.com/en/rest/search/search#search-users
export type GitHubUser = {
  id: number
  login: string
  avatar_url: string
  html_url: string
  type: 'User' | 'Organization'
}

export type UserSearchResponse = {
  total_count: number
  incomplete_results: boolean
  items: GitHubUser[]
}
