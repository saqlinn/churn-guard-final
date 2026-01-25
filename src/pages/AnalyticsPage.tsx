import { motion } from 'framer-motion';
import ChurnCharts from '@/components/dashboard/ChurnCharts';
import { useChurnData } from '@/contexts/ChurnDataContext';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

const AnalyticsPage = () => {
  const { predictions } = useChurnData();

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-foreground mb-1">Analytics</h2>
        <p className="text-muted-foreground">
          Visualize churn risk patterns and customer insights
        </p>
      </motion.div>

      {predictions.length > 0 ? (
        <ChurnCharts data={predictions} />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-border">
            <CardContent className="py-16">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <BarChart3 className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No data to visualize
                </h3>
                <p className="text-muted-foreground">
                  Upload customer data and run predictions to see analytics
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default AnalyticsPage;
