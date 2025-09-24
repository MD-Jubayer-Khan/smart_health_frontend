import { useState } from "react";
import QueryForm from "../components/QueryForm";
import ResultsTable from "../components/ResultsTable";
import ResultsChart from "../components/ResultsChart";

type Patient = { name: string; age: number; condition: string };

export default function Home() {
  const [results, setResults] = useState<Patient[]>([]);
  const [fhirRequest, setFhirRequest] = useState<string | null>(null);

  const handleSubmit = async (query: string) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/query/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResults(data.results || []);
      setFhirRequest(data.simulated_fhir_request);
    } catch (e) {
      console.error(e);
      alert("Backend not running?");
    }
  };

  return (
    <main className="min-h-screen bg-gray-300 p-8">
      <div className="max-w-4xl mx-auto bg-white shadow rounded p-6">
        <h1 className="text-xl font-bold mb-4 text-black">FHIR Front End</h1>
        <QueryForm onSubmit={handleSubmit} />
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <ResultsTable data={results} />
          <ResultsChart data={results} />
        </div>
      </div>
    </main>
  );
}
