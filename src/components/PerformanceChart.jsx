import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function PerformanceChart({ data, dataKey, color }) {
  if (!data || data.length === 0) return <div className="text-text-muted">No chart data available.</div>;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
              <stop offset="95%" stopColor={color} stopOpacity={0.0}/>
            </linearGradient>
            <filter id={`glow-${dataKey}`} x="-20%" y="-20%" width="140%" height="140%">
               <feGaussianBlur stdDeviation="3" result="blur" />
               <feMerge>
                 <feMergeNode in="blur" />
                 <feMergeNode in="SourceGraphic" />
               </feMerge>
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
          <XAxis 
            dataKey="match" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
            dy={10} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
          />
          <Tooltip 
             contentStyle={{ 
               backgroundColor: '#18181b', 
               borderRadius: '8px', 
               border: '1px solid #27272a', 
               boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
               color: '#f8fafc',
               fontWeight: 'bold'
             }}
             itemStyle={{ color: color, fontWeight: 'bold' }}
          />
          <Area 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={3}
            fillOpacity={1} 
            fill={`url(#color-${dataKey})`} 
            activeDot={{ r: 6, strokeWidth: 0, fill: '#fff', style: { filter: `drop-shadow(0px 0px 5px ${color})` } }}
            style={{ filter: `url(#glow-${dataKey})` }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
