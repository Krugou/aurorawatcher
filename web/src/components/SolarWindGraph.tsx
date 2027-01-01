import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { fetchSolarHistory, SolarHistoryPoint } from '../services/solarService';
import { DataFreshness, DataStatus } from './DataStatus';
import { Skeleton } from './Skeleton';

export const SolarWindGraph = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<SolarHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    fetchSolarHistory()
      .then((result) => {
        setData(result);
        setError(false);
        if (result.length > 0) setLastUpdated(Date.now());
      })
      .catch(() => setError(true))
      .finally(() => {
        setLoading(false);
      });
  }, [requestId]);

  if (loading) return <Skeleton className="h-64 w-full mb-8" />;
  const retry = () => {
    setLoading(true);
    setRequestId((id) => id + 1);
  };
  if (error || data.length === 0)
    return (
      <DataStatus
        source={t('data_state.noaa')}
        state={error ? 'error' : 'empty'}
        lastUpdated={lastUpdated}
        onRetry={retry}
      />
    );

  // Filter last 6 hours
  const recentData = data.filter((d) => Date.now() - d.timestamp < 6 * 60 * 60 * 1000);

  const formatTime = (unix: number) => {
    const d = new Date(unix);
    return `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-2">
      <div className="neo-card h-[250px] w-full mt-4 overflow-hidden relative">
        <ResponsiveContainer width="100%" height="100%" minHeight={0} minWidth={0}>
          <ComposedChart data={recentData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTime}
              stroke="#3b4263"
              tick={{ fill: '#8087a6', fontFamily: 'monospace', fontSize: 10 }}
            />
            {/* Left Axis: Speed */}
            <YAxis
              yAxisId="speed"
              orientation="left"
              stroke="#3b4263"
              tick={{ fill: '#8087a6', fontFamily: 'monospace', fontSize: 10 }}
              label={{
                value: t('common.unit_speed'),
                angle: -90,
                position: 'insideLeft',
                fill: '#8087a6',
                fontFamily: 'monospace',
              }}
              domain={['auto', 'auto']}
            />
            {/* Right Axis: Bz */}
            <YAxis
              yAxisId="bz"
              orientation="right"
              stroke="#8b5cf6"
              tick={{ fill: '#8b5cf6', fontFamily: 'monospace', fontSize: 10 }}
              label={{
                value: t('common.unit_mag'),
                angle: 90,
                position: 'insideRight',
                fill: '#8b5cf6',
                fontFamily: 'monospace',
              }}
              domain={[-20, 20]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 15, 0.95)',
                borderColor: 'rgba(255,255,255,0.1)',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '10px',
                boxShadow: '0 0 20px rgba(141, 136, 229, 0.1)',
              }}
              itemStyle={{ color: '#fff', fontFamily: 'monospace' }}
              labelStyle={{
                color: '#fff',
                fontWeight: 'bold',
                marginBottom: '4px',
                fontFamily: 'monospace',
              }}
              labelFormatter={(label) => formatTime(Number(label))}
            />
            <Legend
              wrapperStyle={{ paddingTop: '10px', fontFamily: 'monospace', color: '#8087a6' }}
            />

            <Area
              yAxisId="speed"
              type="step"
              dataKey="speed"
              fill="#8d88e5"
              stroke="#8d88e5"
              strokeWidth={2}
              fillOpacity={0.1}
              name={t('graphs.speed_label')}
            />
            <Line
              yAxisId="bz"
              type="step"
              dataKey="bz"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#06091e', strokeWidth: 2 }}
              name={t('graphs.bz_label')}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs font-mono text-white/65 mt-2 text-center uppercase tracking-wider">
        {t('graphs.solar_hint')}
      </p>
      <details className="raw-data-details">
        <summary>{t('graphs.rawData')}</summary>
        <pre>{JSON.stringify(recentData.slice(-5), null, 2)}</pre>
      </details>
      {lastUpdated && <DataFreshness source={t('data_state.noaa')} lastUpdated={lastUpdated} />}
    </div>
  );
};
