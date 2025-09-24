import React, { useState, useEffect } from "react";

export default function QueryForm({ onSubmit }: { onSubmit: (q: string) => void }) {
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query) return setFiltered([]);
      try {
        const res = await fetch(`${API_URL}/api/suggestions/?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setFiltered(data);
        setShowSuggestions(data.length > 0);
      } catch (err) {
        console.error("Failed to fetch suggestions", err);
      }
    };

    fetchSuggestions();
  }, [query]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query) return;
    onSubmit(query);
    setShowSuggestions(false);
  };

  const handleSelectSuggestion = (s: string) => {
    setQuery(s);      // replace input with selected suggestion
    setShowSuggestions(false);
    onSubmit(s);      // optionally trigger submit immediately
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex gap-2 text-black items-start">
      {/* Input field */}
      <div className="flex-1 relative">
        <input
          className="w-full border p-2 rounded"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask something..."
          onFocus={() => setShowSuggestions(filtered.length > 0)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 100)} // slight delay
        />
        {/* Suggestions dropdown */}
        {showSuggestions && (
          <ul className="absolute top-full left-0 right-0 bg-white border rounded shadow max-h-40 overflow-auto z-10">
            {filtered.map((ex) => (
              <li
                key={ex}
                className="p-2 cursor-pointer hover:bg-blue-100"
                onMouseDown={() => handleSelectSuggestion(ex)} // use onMouseDown instead of onClick
              >
                {ex}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="submit" className="p-2 bg-blue-600 text-white rounded">
        Run
      </button>
    </form>
  );
}
