import type { HealthInfoResponse } from "../types";

export default function HealthInfoCard({ data }: { data: HealthInfoResponse | null }) {
  if (!data) return <div className="text-black p-4">No health info yet</div>;

  return (
    <div className="bg-white rounded shadow p-4 text-black space-y-4">
      <h2 className="text-lg font-bold">Query: {data.query}</h2>
      {data.educational_content.length > 0 && (
        <div>
          <ul className="space-y-2">
            {data.educational_content.map((c, i) => (
              <li key={i} className="border p-2 rounded">
                <p className="font-semibold">{c.title} ({c.source})</p>
                <p>{c.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.related_topics.length > 0 && (
        <div>
          <h3 className="font-semibold mb-2">Related Topics</h3>
          <div className="flex flex-wrap gap-2">
            {data.related_topics.map((t, i) => (
              <span key={i} className="bg-gray-200 p-1 rounded text-sm">{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
