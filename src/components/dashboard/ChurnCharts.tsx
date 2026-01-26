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
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, TrendingUp, Users, AlertTriangle } from 'lucide-react';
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
  const trendRef = useRef<HTMLDivElement>(null);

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
    percentage: ((value / data.length) * 100).toFixed(1),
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
    count,
  }));

  // Histogram data with more detail
  const bins = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const histogramData = bins.slice(0, -1).map((bin, index) => {
    const count = data.filter((item) => {
      const prob = item.churn_probability * 100;
      return prob >= bin && prob < bins[index + 1];
    }).length;
    return {
      range: `${bin}-${bins[index + 1]}%`,
      count,
      fill: bin >= 70 ? COLORS.High : bin >= 40 ? COLORS.Medium : COLORS.Low,
    };
  });

  // Cumulative distribution data
  const sortedByProb = [...data].sort((a, b) => a.churn_probability - b.churn_probability);
  const cumulativeData = sortedByProb.map((item, index) => ({
    probability: (item.churn_probability * 100).toFixed(0),
    cumulative: (((index + 1) / data.length) * 100).toFixed(1),
  }));

  // Sample every 10th point for smoother visualization
  const sampledCumulative = cumulativeData.filter((_, i) => i % Math.max(1, Math.floor(data.length / 20)) === 0);

  const downloadChart = async (ref: React.RefObject<HTMLDivElement>, filename: string) => {
    if (ref.current) {
      const canvas = await html2canvas(ref.current, { backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  // Stats summary
  const avgProbability = (data.reduce((sum, item) => sum + item.churn_probability, 0) / data.length * 100).toFixed(1);
  const highRiskCount = riskDistribution['High'] || 0;
  const highRiskPercentage = ((highRiskCount / data.length) * 100).toFixed(1);

  if (data.length === 0) {
    return null;
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm text-muted-foreground">
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Analyzed</p>
                <p className="text-2xl font-bold text-foreground">{data.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <TrendingUp className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg. Churn Probability</p>
                <p className="text-2xl font-bold text-foreground">{avgProbability}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Risk Customers</p>
                <p className="text-2xl font-bold text-foreground">{highRiskCount} <span className="text-sm font-normal text-muted-foreground">({highRiskPercentage}%)</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-border stat-card-shadow h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Risk Distribution</CardTitle>
                <CardDescription>Customer breakdown by risk level</CardDescription>
              </div>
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
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={`cell-${entry.name}`}
                        fill={COLORS[entry.name as keyof typeof COLORS]}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    formatter={(value) => <span className="text-foreground">{value}</span>}
                  />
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
          <Card className="border-border stat-card-shadow h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Average Probability by Risk</CardTitle>
                <CardDescription>Mean churn probability per category</CardDescription>
              </div>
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
                <BarChart data={barData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: 'hsl(var(--muted-foreground))' }} width={60} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="average" radius={[0, 4, 4, 0]} name="Avg. Probability %">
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
        >
          <Card className="border-border stat-card-shadow h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Probability Distribution</CardTitle>
                <CardDescription>Customer count by probability range</CardDescription>
              </div>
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
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Customers">
                    {histogramData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Cumulative Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="border-border stat-card-shadow h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Cumulative Distribution</CardTitle>
                <CardDescription>% of customers below each probability</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadChart(trendRef, 'cumulative-distribution')}
              >
                <Download className="w-4 h-4 mr-2" />
                PNG
              </Button>
            </CardHeader>
            <CardContent ref={trendRef}>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={sampledCumulative}>
                  <defs>
                    <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217, 91%, 50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(217, 91%, 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="probability" 
                    tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                    label={{ value: 'Churn Probability %', position: 'bottom', fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    label={{ value: 'Cumulative %', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="cumulative" 
                    stroke="hsl(217, 91%, 50%)" 
                    strokeWidth={2}
                    fill="url(#colorCumulative)" 
                    name="Cumulative %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ChurnCharts;
