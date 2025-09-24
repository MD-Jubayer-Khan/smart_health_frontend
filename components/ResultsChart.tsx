import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ResultsChart({ data }:{data:{name:string,age:number,condition:string}[]}) {
  const counts: {[k:string]:number} = {};
  data.forEach(p=>{ counts[p.condition]=(counts[p.condition]||0)+1; });
  const labels = Object.keys(counts);
  const chartData = {
    labels,
    datasets: [{ label: "Patients by Condition", data: labels.map(l=>counts[l]) }]
  };
  return (
    <div className=" rounded shadow p-4">
      <h2 className="font-semibold mb-2 text-black">Chart</h2>
      <Bar data={chartData}/>
    </div>
  );
}
