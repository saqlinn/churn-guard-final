import { motion } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import RiskBadge from './RiskBadge';
import { PredictionResult } from '@/contexts/ChurnDataContext';

interface PredictionsTableProps {
  data: PredictionResult[];
}

const PredictionsTable = ({ data }: PredictionsTableProps) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No prediction data available. Upload a file to get started.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <ScrollArea className="h-[400px] rounded-lg border border-border">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead className="font-semibold text-foreground">Customer ID</TableHead>
              <TableHead className="font-semibold text-foreground">Churn Probability</TableHead>
              <TableHead className="font-semibold text-foreground">Risk Level</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow 
                key={row.customer_id || index}
                className="hover:bg-muted/30 transition-colors"
              >
                <TableCell className="font-medium">{row.customer_id}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          row.churn_probability > 0.7 
                            ? 'bg-risk-high' 
                            : row.churn_probability > 0.4 
                              ? 'bg-risk-medium' 
                              : 'bg-risk-low'
                        }`}
                        style={{ width: `${row.churn_probability * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {(row.churn_probability * 100).toFixed(1)}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <RiskBadge level={row.risk_level} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </motion.div>
  );
};

export default PredictionsTable;
