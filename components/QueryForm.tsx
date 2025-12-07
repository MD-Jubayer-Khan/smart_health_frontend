import React, { useState, useEffect, useRef } from "react";
import type { SuggestionsResponse } from "../types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function QueryForm({ onSubmit }: { onSubmit: (q: string) => void }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [count, setCount] = useState(50);
  const [showSuggestionCountdown, setShowSuggestionCountdown] = useState(false);

  const mountedRef = useRef(true);
  const slowDetectorRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const fetchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (slowDetectorRef.current) window.clearTimeout(slowDetectorRef.current);
      if (countdownRef.current) window.clearInterval(countdownRef.current);
      if (fetchTimerRef.current) window.clearTimeout(fetchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    // Cancel any pending fetch timer
    if (fetchTimerRef.current) window.clearTimeout(fetchTimerRef.current);

    if (!query.trim()) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      setShowSuggestionCountdown(false);
      return;
    }

    // Small debounce before calling suggestions API
    fetchTimerRef.current = window.setTimeout(async () => {
      if (!mountedRef.current) return;

      setLoadingSuggestions(true);
      setShowSuggestionCountdown(false);
      setCount(50);

      // Start slow-detector: if API doesn't respond in 4s, start countdown UI
      slowDetectorRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setShowSuggestionCountdown(true);
        // start countdown interval
        countdownRef.current = window.setInterval(() => {
          setCount(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
      }, 4000);

      try {
        const res = await fetch(`${API_URL}/api/suggestions/?q=${encodeURIComponent(query)}`);
        // stop slow detector and countdown as soon as we get any response (ok or not)
        if (slowDetectorRef.current) {
          window.clearTimeout(slowDetectorRef.current);
          slowDetectorRef.current = null;
        }
        if (countdownRef.current) {
          window.clearInterval(countdownRef.current);
          countdownRef.current = null;
        }

        if (!res.ok) {
          // backend returned non-OK (but not CORS blocked etc.)
          console.error("Backend returned", res.status, res.statusText);
          setSuggestions([]);
        } else {
          // parse JSON safely
          const dataText = await res.text();
          try {
            const data: SuggestionsResponse = JSON.parse(dataText);
            setSuggestions(data.suggestions || []);
          } catch (err) {
            console.error("Invalid JSON from suggestions API:", dataText);
            setSuggestions([]);
          }
        }
      } catch (err) {
        // network / CORS / fetch failure
        console.error("Failed to fetch suggestions", err);
        // ensure countdown stops (we may still want to show countdown if server is waking, but here we stop)
        if (slowDetectorRef.current) {
          window.clearTimeout(slowDetectorRef.current);
          slowDetectorRef.current = null;
        }
        if (countdownRef.current) {
          window.clearInterval(countdownRef.current);
          countdownRef.current = null;
        }
        setSuggestions([]);
      } finally {
        if (mountedRef.current) {
          setLoadingSuggestions(false);
          setShowSuggestionCountdown(false);
        }
      }
    }, 250); // debounce 250ms

    return () => {
      if (fetchTimerRef.current) {
        window.clearTimeout(fetchTimerRef.current);
        fetchTimerRef.current = null;
      }
    };
  }, [query]);

  // Select a suggestion reliably (use onMouseDown where this is called so it fires before blur)
  const handleSelectSuggestion = (s: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault(); // prevents input blur race
    setQuery(s);
    setSuggestions([]);
    // call onSubmit after updating query
    onSubmit(s);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // clear suggestions and submit
    setSuggestions([]);
    onSubmit(q);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex gap-2 text-black items-start w-full">
      <div className="flex-1 relative">
        <input
          className="w-full border p-2 rounded"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask something..."
          onFocus={() => {/* keep suggestions controlled by state */}}
        />

        {/* Countdown notice for suggestion fetch (appears only when slow) */}
        {loadingSuggestions && showSuggestionCountdown && (
          <div className="absolute left-0 right-0 mt-2 bg-white p-2 rounded shadow text-center z-20">
            <div className="text-red-600 font-semibold">Waking server...</div>
            <div>Please wait <span className="font-bold">{count}</span> sec</div>
          </div>
        )}

        {/* Suggestions dropdown */}
        {suggestions.length > 0 && (
          <ul className="absolute top-full left-0 right-0 bg-white border rounded shadow max-h-40 overflow-auto z-30 mt-2">
            {suggestions.map((ex) => (
              <li
                key={ex}
                className="p-2 cursor-pointer hover:bg-blue-100"
                // use onMouseDown so the handler runs before input loses focus
                onMouseDown={(e) => handleSelectSuggestion(ex, e)}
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
