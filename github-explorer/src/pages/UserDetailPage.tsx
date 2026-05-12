import { useParams, Link } from 'react-router-dom'

// Placeholder for Day 1. Day 2 fills this in: profile card + paginated repos.
export default function UserDetailPage() {
  const { username } = useParams<{ username: string }>()

  return (
    <div>
      <Link to="/" className="text-sm text-blue-600 hover:underline">
        &larr; Back to search
      </Link>
      <h1 className="mt-4 text-2xl font-bold">{username}</h1>
      <p className="mt-2 text-slate-500">
        Detail page coming on Day 2 — profile, repos, the works.
      </p>
    </div>
  )
}
