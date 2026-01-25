import { motion } from 'framer-motion';
import { Users, AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import PredictionsTable from '@/components/dashboard/PredictionsTable';
import ChurnCharts from '@/components/dashboard/ChurnCharts';
import { useChurnData } from '@/contexts/ChurnDataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const DashboardPage = () => {
  const { predictions } = useChurnData();

  const stats = {
    total: predictions.length,
    high: predictions.filter(p => p.risk_level === 'High').length,
    medium: predictions.filter(p => p.risk_level === 'Medium').length,
    low: predictions.filter(p => p.risk_level === 'Low').length,
  };

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-foreground mb-1">Overview</h2>
        <p className="text-muted-foreground">
          Monitor customer churn risk and take proactive retention actions
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Customers"
          value={stats.total || '—'}
          icon={Users}
          variant="blue"
          delay={0}
        />
        <StatCard
          title="High Risk"
          value={stats.high || '—'}
          icon={AlertTriangle}
          variant="red"
          delay={0.1}
        />
        <StatCard
          title="Medium Risk"
          value={stats.medium || '—'}
          icon={AlertCircle}
          variant="orange"
          delay={0.2}
        />
        <StatCard
          title="Low Risk"
          value={stats.low || '—'}
          icon={CheckCircle}
          variant="green"
          delay={0.3}
        />
      </div>

      {/* Predictions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border-border stat-card-shadow">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Prediction Results</CardTitle>
          </CardHeader>
          <CardContent>
            <PredictionsTable data={predictions} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts */}
      {predictions.length > 0 && <ChurnCharts data={predictions} />}
    </div>
  );
};

export default DashboardPage;
