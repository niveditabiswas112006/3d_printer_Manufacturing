import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function RegionChart() {

  const data = [
    {
      region: "Mumbai",
      jobs: 120
    },
    {
      region: "Pune",
      jobs: 90
    },
    {
      region: "Bangalore",
      jobs: 150
    },
    {
      region: "Delhi",
      jobs: 70
    }
  ];

  return (
    <div style={{ width: "100%", height: 300 }}>

      <h2>Jobs By Region</h2>

      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="region" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="jobs" />
        </BarChart>
      </ResponsiveContainer>

    </div>
  );
}

export default RegionChart;