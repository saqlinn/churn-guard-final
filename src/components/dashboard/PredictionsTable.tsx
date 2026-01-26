import { useState, useMemo } from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Search, Filter, X } from 'lucide-react';
import RiskBadge from './RiskBadge';
import { PredictionResult } from '@/contexts/ChurnDataContext';

interface PredictionsTableProps {
  data: PredictionResult[];
}

type RiskFilter = 'All' | 'High' | 'Medium' | 'Low';

const PredictionsTable = ({ data }: PredictionsTableProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('All');
  const [probabilityRange, setProbabilityRange] = useState<[number, number]>([0, 100]);
  const [showFilters, setShowFilters] = useState(false);

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      // Search filter
      const matchesSearch = row.customer_id
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      // Risk level filter
      const matchesRisk = riskFilter === 'All' || row.risk_level === riskFilter;

      // Probability range filter
      const probability = row.churn_probability * 100;
      const matchesProbability =
        probability >= probabilityRange[0] && probability <= probabilityRange[1];

      return matchesSearch && matchesRisk && matchesProbability;
    });
  }, [data, searchQuery, riskFilter, probabilityRange]);

  const clearFilters = () => {
    setSearchQuery('');
    setRiskFilter('All');
    setProbabilityRange([0, 100]);
  };

  const hasActiveFilters =
    searchQuery !== '' || riskFilter !== 'All' || probabilityRange[0] !== 0 || probabilityRange[1] !== 100;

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
      className="space-y-4"
    >
      {/* Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by Customer ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Filter Toggle Button */}
          <Button
            variant={showFilters ? 'secondary' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                {(riskFilter !== 'All' ? 1 : 0) +
                  (probabilityRange[0] !== 0 || probabilityRange[1] !== 100 ? 1 : 0)}
              </span>
            )}
          </Button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} className="gap-2">
              <X className="w-4 h-4" />
              Clear
            </Button>
          )}
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 bg-muted/50 rounded-lg space-y-4"
          >
            {/* Risk Level Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Risk Level</label>
              <Tabs value={riskFilter} onValueChange={(v) => setRiskFilter(v as RiskFilter)}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="All">All</TabsTrigger>
                  <TabsTrigger value="High">High</TabsTrigger>
                  <TabsTrigger value="Medium">Medium</TabsTrigger>
                  <TabsTrigger value="Low">Low</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Probability Range Filter */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">
                  Churn Probability Range
                </label>
                <span className="text-sm text-muted-foreground">
                  {probabilityRange[0]}% - {probabilityRange[1]}%
                </span>
              </div>
              <Slider
                value={probabilityRange}
                onValueChange={(value) => setProbabilityRange(value as [number, number])}
                max={100}
                min={0}
                step={5}
                className="w-full"
              />
            </div>
          </motion.div>
        )}

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          Showing {filteredData.length} of {data.length} results
        </div>
      </div>

      {/* Table */}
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
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                  No results match your filters
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((row, index) => (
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
              ))
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </motion.div>
  );
};

export default PredictionsTable;
