import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Legend, Tooltip);

export const chartColors = {
  primary: '#2f3ba3',
  accent: '#7b3fe4',
  success: '#1aa367',
  warning: '#e08a1e',
  danger: '#d64550',
  info: '#2f8fd6',
  muted: '#c7cbe0',
};

export const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
  },
};
