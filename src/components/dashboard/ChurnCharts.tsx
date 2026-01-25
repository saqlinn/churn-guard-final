import { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { PredictionResult } from '@/contexts/ChurnDataContext';

interface ChurnChartsProps {
  data: PredictionResult[];
}

const COLORS = {
  Low: 'hsl(142, 76%, 36%)',
  Medium: 'hsl(32, 95%, 44%)',
  High: 'hsl(0, 84%, 60%)',
};

const ChurnCharts = ({ data }: ChurnChartsProps) => {
  const pieRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const histRef = useRef<HTMLDivElement>(null);

  // Calculate risk distribution
  const riskDistribution = data.reduce(
    (acc, item) => {
      acc[item.risk_level] = (acc[item.risk_level] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const pieData = Object.entries(riskDistribution).map(([name, value]) => ({
    name,
    value,
  }));

  // Calculate average probability per risk level
  const avgByRisk = data.reduce(
    (acc, item) => {
      if (!acc[item.risk_level]) {
        acc[item.risk_level] = { total: 0, count: 0 };
      }
      acc[item.risk_level].total += item.churn_probability;
      acc[item.risk_level].count += 1;
      return acc;
    },
    {} as Record<string, { total: number; count: number }>
  );

  const barData = Object.entries(avgByRisk).map(([name, { total, count }]) => ({
    name,
    average: Number(((total / count) * 100).toFixed(1)),
  }));

  // Histogram data
  const bins = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const histogramData = bins.slice(0, -1).map((bin, index) => {
    const count = data.filter((item) => {
      const prob = item.churn_probability * 100;
      return prob >= bin && prob < bins[index + 1];
    }).length;
    return {
      range: `${bin}-${bins[index + 1]}%`,
      count,
    };
  });

  const downloadChart = async (ref: React.RefObject<HTMLDivElement>, filename: string) => {
    if (ref.current) {
      const canvas = await html2canvas(ref.current, { backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Pie Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="border-border stat-card-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Risk Distribution</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadChart(pieRef, 'risk-distribution')}
            >
              <Download className="w-4 h-4 mr-2" />
              PNG
            </Button>
          </CardHeader>
          <CardContent ref={pieRef}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={COLORS[entry.name as keyof typeof COLORS]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border-border stat-card-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Average Probability by Risk</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadChart(barRef, 'avg-probability')}
            >
              <Download className="w-4 h-4 mr-2" />
              PNG
            </Button>
          </CardHeader>
          <CardContent ref={barRef}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis dataKey="name" tick={{ fill: 'hsl(215, 16%, 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215, 16%, 47%)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    border: '1px solid hsl(214, 32%, 91%)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="average" radius={[4, 4, 0, 0]}>
                  {barData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={COLORS[entry.name as keyof typeof COLORS]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Histogram */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="lg:col-span-2"
      >
        <Card className="border-border stat-card-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Churn Probability Distribution</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadChart(histRef, 'probability-distribution')}
            >
              <Download className="w-4 h-4 mr-2" />
              PNG
            </Button>
          </CardHeader>
          <CardContent ref={histRef}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={histogramData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis dataKey="range" tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 16%, 47%)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    border: '1px solid hsl(214, 32%, 91%)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(217, 91%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ChurnCharts;
