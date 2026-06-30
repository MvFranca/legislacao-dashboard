interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  accent?: 'green' | 'blue' | 'gold' | 'red';
  loading?: boolean;
}

export function StatCard({ title, value, subtitle, accent = 'blue', loading }: StatCardProps) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <span className="stat-title">{title}</span>
      {loading ? (
        <div className="stat-skeleton" />
      ) : (
        <>
          <span className="stat-value">{value}</span>
          {subtitle && <span className="stat-subtitle">{subtitle}</span>}
        </>
      )}
    </div>
  );
}
