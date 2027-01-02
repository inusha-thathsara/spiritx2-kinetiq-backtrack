'use client';

import React from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LoadDataPoint } from '@/lib/types';

/**
 * PRIVATE — Coach & Athlete views ONLY.
 * Renders the 28-day daily session load + rolling ACWR trend using Recharts.
 * Never import or render this component under src/app/scout/**.
 */
interface AcwrChartProps {
  data: LoadDataPoint[];
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[1]}/${parts[2]}`;
}

export function AcwrChart({ data }: AcwrChartProps) {
  const chartData = data.map((point) => ({
    ...point,
    shortDate: formatShortDate(point.date),
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 12, right: 16, bottom: 4, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E6D8DA"
            vertical={false}
          />

          {/* Optimal ACWR band (0.8 - 1.3) */}
          <ReferenceArea
            yAxisId="acwr"
            y1={0.8}
            y2={1.3}
            fill="#EEF6EC"
            fillOpacity={0.75}
            ifOverflow="extendDomain"
          />

          {/* High risk threshold at 1.5 */}
          <ReferenceLine
            yAxisId="acwr"
            y={1.5}
            stroke="#B91C1C"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: '1.5 High Risk',
              position: 'insideTopRight',
              fill: '#B91C1C',
              fontSize: 11,
            }}
          />

          <XAxis
            dataKey="shortDate"
            tick={{ fill: '#6E5558', fontSize: 11 }}
            axisLine={{ stroke: '#E6D8DA' }}
            tickLine={false}
            interval={3}
          />

          <YAxis
            yAxisId="load"
            orientation="left"
            tick={{ fill: '#6E5558', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
          />

          <YAxis
            yAxisId="acwr"
            orientation="right"
            domain={[0.5, 1.8]}
            tick={{ fill: '#6B0F1A', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={36}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E6D8DA',
              borderRadius: '0.5rem',
              fontSize: '12px',
              color: '#1F0A0C',
            }}
            formatter={(value, name) => {
              const numeric = Number(value);
              if (name === 'acwr') {
                return [numeric.toFixed(2), 'ACWR Ratio'];
              }
              return [`${Math.round(numeric)} AU`, 'Daily Load'];
            }}
            labelFormatter={(label) => `Date: ${label}`}
          />

          <Bar
            yAxisId="load"
            dataKey="daily_load"
            name="daily_load"
            fill="#E6D8DA"
            radius={[3, 3, 0, 0]}
            maxBarSize={14}
          />

          <Line
            yAxisId="acwr"
            type="monotone"
            dataKey="acwr"
            name="acwr"
            stroke="#6B0F1A"
            strokeWidth={2.5}
            dot={{ r: 2.5, fill: '#6B0F1A', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#B20016', stroke: '#FFFFFF', strokeWidth: 1.5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
