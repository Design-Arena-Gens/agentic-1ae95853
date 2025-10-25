"use client";

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

type Props = {
  balance: number;
  equity: number;
};

export function BalanceTrend({ balance, equity }: Props) {
  const data = {
    labels: ["T-4", "T-3", "T-2", "T-1", "Live"],
    datasets: [
      {
        label: "Balance",
        data: [balance * 0.96, balance * 0.97, balance * 0.99, balance * 1.01, balance],
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.2)"
      },
      {
        label: "Equity",
        data: [equity * 0.95, equity * 0.98, equity, equity * 1.01, equity * 1.02],
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.2)"
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        ticks: {
          color: "#9ca3af"
        },
        grid: {
          color: "rgba(148, 163, 184, 0.1)"
        }
      },
      y: {
        ticks: {
          color: "#9ca3af"
        },
        grid: {
          color: "rgba(148, 163, 184, 0.05)"
        }
      }
    }
  };

  return <Line data={data} options={options} height={120} />;
}
