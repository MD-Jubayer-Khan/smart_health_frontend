import { useState } from "react";
import QueryForm from "../components/QueryForm";
import HealthInfoCard from "../components/HealthInfoCard";

const API_URL = "http://127.0.0.1:8000"; // change to backend deployment URL when needed

export default function Home() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [healthInfo, setHealthInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [count, setCount] = useState(50);

  const handleSubmit = async (query: string) => {
    setLoading(true);
    setShowCountdown(false);
    setCount(50);

    let countdownTimer: NodeJS.Timeout | null = null;

    // If backend takes more than 4 sec → countdown begins
    const slowDetector = setTimeout(() => {
      setShowCountdown(true);
      countdownTimer = setInterval(() => {
        setCount(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }, 4000);

    try {
      const res = await fetch(`${API_URL}/api/health-info/?q=${encodeURIComponent(query)}`);

      clearTimeout(slowDetector);
      if (countdownTimer) clearInterval(countdownTimer);

      const data = await res.json();
      setHealthInfo(data);
    } catch (error) {
      console.error("Request failed:", error);
      setHealthInfo(null);
      alert("Server is not active yet — still waking up.");
    }

    setLoading(false);
    setShowCountdown(false);
  };


  return (
    <>
     <h1 className="bg-[#ffffff] p-6 text-black font-bold ">Smart Health Portal</h1>
      <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Input Form */}
        <QueryForm onSubmit={handleSubmit} />

        {/* 🟡 Show this ONLY if backend responds slowly */}
        {loading && showCountdown && (
          <div className="text-center text-gray-700 bg-white p-4 rounded-lg shadow animate-pulse">
            <p className="font-semibold text-red-600 text-lg">
              Server inactive — waking up...
            </p>
            <p className="mt-1">Please wait <span className="font-bold text-black">{count}</span> seconds.</p>
          </div>
        )}

        {/* Final Result */}
        {healthInfo && <HealthInfoCard data={healthInfo} />}
      </div>
    </div>
    </>
  );
}
