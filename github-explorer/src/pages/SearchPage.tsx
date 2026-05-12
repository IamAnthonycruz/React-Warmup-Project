import { useState } from "react";
import { Link } from "react-router-dom";
import { useDebounce } from "../hooks/useDebounce";
import { useUserSearch } from "../hooks/useUserSearch";

export default function SearchPage() {
  const [input, setInput] = useState("");
  const debouncedQuery = useDebounce(input, 300);

  const { data, isLoading, isError, error, fetchStatus } =
    useUserSearch(debouncedQuery);

  const renderContent = () => {
    if (!debouncedQuery.trim()) return <p>Type to search</p>;
    if (isError) return <p>Error {error.message}</p>;
    if (isLoading) return <p>Searching...</p>;
    if (data?.length === 0) return <p> no users found</p>;

    return data?.map((user) => (
      <Link
        to={`/users/${user.login}`}
        key={user.id}
        className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
      >
        <img
          src={user.avatar_url}
          alt=""
          className="w-10 h-10 rounded-full bg-slate-200"
        />
        <span className="font-medium text-slate-700">{user.login}</span>
      </Link>
    ));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Find a GitHub user</h1>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Start typing a username…"
        aria-label="GitHub username"
        className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="min-h-[200px]">{renderContent()}</div>
    </div>
  );
}
