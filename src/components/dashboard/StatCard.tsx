import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  variant: 'blue' | 'green' | 'orange' | 'red';
  delay?: number;
}

const variantStyles = {
  blue: {
    bg: 'bg-stat-blue',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  green: {
    bg: 'bg-stat-green',
    iconBg: 'bg-risk-low/10',
    iconColor: 'text-risk-low',
  },
  orange: {
    bg: 'bg-stat-orange',
    iconBg: 'bg-risk-medium/10',
    iconColor: 'text-risk-medium',
  },
  red: {
    bg: 'bg-stat-red',
    iconBg: 'bg-risk-high/10',
    iconColor: 'text-risk-high',
  },
};

const StatCard = ({ title, value, icon: Icon, variant, delay = 0 }: StatCardProps) => {
  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={cn(
        'rounded-xl p-6 border border-border stat-card-shadow hover-lift',
        styles.bg
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', styles.iconBg)}>
          <Icon className={cn('w-6 h-6', styles.iconColor)} />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
