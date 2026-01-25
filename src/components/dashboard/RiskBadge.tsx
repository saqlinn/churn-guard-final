import { cn } from '@/lib/utils';

interface RiskBadgeProps {
  level: 'Low' | 'Medium' | 'High';
}

const RiskBadge = ({ level }: RiskBadgeProps) => {
  const styles = {
    Low: 'bg-risk-low-bg text-risk-low border-risk-low/20',
    Medium: 'bg-risk-medium-bg text-risk-medium border-risk-medium/20',
    High: 'bg-risk-high-bg text-risk-high border-risk-high/20',
  };

  return (
    <span className={cn(
      'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border',
      styles[level]
    )}>
      {level}
    </span>
  );
};

export default RiskBadge;
