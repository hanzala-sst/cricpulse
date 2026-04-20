export default function StatCard({ title, value, icon: Icon, trend, accent = 'accent.blue' }) {
  const isGreen = accent === 'perf.green';
  const isRed = accent === 'perf.red';
  
  let glowColor = isGreen ? 'group-hover:shadow-glow-green' : isRed ? 'group-hover:shadow-glow-red' : 'group-hover:shadow-glow-blue';
  let iconColor = isGreen ? 'text-perf-green bg-perf-green/10' : isRed ? 'text-perf-red bg-perf-red/10' : 'text-accent-blue bg-accent-blue/10';

  // Manual override for Tailwind classes dynamically (using raw values)
  if (isRed) {
    iconColor = 'text-red-500 bg-red-500/10';
  }

  return (
    <div className={`card flex items-center justify-between group ${glowColor} border-border/50`}>
      <div>
        <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-2">{title}</p>
        <div className="flex items-baseline gap-3">
          <h3 className="text-4xl font-display font-bold text-white">{value}</h3>
          {trend && (
            <span className="text-[10px] font-bold text-accent-blue bg-accent-blue/10 border border-accent-blue/20 px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
              {trend}
            </span>
          )}
        </div>
      </div>
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${iconColor}`}>
        {Icon && <Icon className="w-6 h-6" />}
      </div>
    </div>
  );
}
