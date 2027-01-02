'use client';

import React, { useState } from 'react';

interface AcwrChartProps {
  values: [number, number, number, number];
}

const WEEK_LABELS = ['W1', 'W2', 'W3', 'W4'];
const X_POSITIONS = [54, 144, 234, 324];

function valueToY(v: number): number {
  const clamped = Math.max(0.6, Math.min(1.65, v));
  const minVal = 0.6;
  const maxVal = 1.65;
  const topY = 14;
  const bottomY = 98;
  return bottomY - ((clamped - minVal) / (maxVal - minVal)) * (bottomY - topY);
}

export function AcwrChart({ values }: AcwrChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const sweetTop = valueToY(1.3);
  const sweetBottom = valueToY(0.8);
  const thresholdY = valueToY(1.5);

  const points = values.map((val, idx) => ({
    x: X_POSITIONS[idx],
    y: valueToY(val),
    val,
    label: WEEK_LABELS[idx],
  }));

  const polylineStr = points.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full">
        <svg
          viewBox="0 0 360 128"
          className="w-full h-36 overflow-visible"
          role="img"
          aria-label={`4-week ACWR trend chart: ${points
            .map((p) => `${p.label} ${p.val.toFixed(2)}`)
            .join(', ')}`}
        >
          {/* Sweet spot band 0.8 - 1.3 */}
          <rect
            x="32"
            y={sweetTop}
            width="312"
            height={sweetBottom - sweetTop}
            rx="4"
            className="fill-light-optimal-bg dark:fill-dark-optimal-bg opacity-80"
          />

          {/* High risk threshold 1.5 */}
          <line
            x1="32"
            y1={thresholdY}
            x2="344"
            y2={thresholdY}
            stroke="#B91C1C"
            strokeDasharray="4 3"
            strokeWidth="1.2"
          />

          {/* Axis reference labels */}
          <text
            x="4"
            y={thresholdY + 3.5}
            fontSize="10"
            className="fill-light-high-risk-text dark:fill-dark-high-risk-text font-mono"
          >
            1.5
          </text>
          <text
            x="4"
            y={sweetTop + 3.5}
            fontSize="10"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
          >
            1.3
          </text>
          <text
            x="4"
            y={sweetBottom + 3.5}
            fontSize="10"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
          >
            0.8
          </text>

          {/* Line path */}
          <polyline
            fill="none"
            stroke="#A11D2D"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />

          {/* Data points */}
          {points.map((p, idx) => {
            const fill =
              p.val >= 1.4
                ? '#B91C1C'
                : p.val >= 1.25
                ? '#F59E0B'
                : '#166534';
            const isHovered = hoveredIndex === idx;
            return (
              <g
                key={p.label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 4.5}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                {isHovered && (
                  <g>
                    <rect
                      x={p.x - 24}
                      y={Math.max(2, p.y - 26)}
                      width="48"
                      height="18"
                      rx="4"
                      className="fill-light-on-surface dark:fill-dark-on-surface"
                    />
                    <text
                      x={p.x}
                      y={Math.max(14, p.y - 14)}
                      textAnchor="middle"
                      fontSize="10"
                      className="fill-light-surface dark:fill-dark-surface font-mono font-semibold"
                    >
                      {p.val.toFixed(2)}
                    </text>
                  </g>
                )}
                <text
                  x={p.x}
                  y="119"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={idx === 3 ? '600' : '400'}
                  className={
                    idx === 3
                      ? 'fill-light-on-surface dark:fill-dark-on-surface'
                      : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant'
                  }
                >
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface FormTrendChartProps {
  values: [number, number, number, number];
}

export function FormTrendChart({ values }: FormTrendChartProps) {
  const minVal = Math.min(...values) - 4;
  const maxVal = Math.max(...values) + 4;
  const span = Math.max(8, maxVal - minVal);
  const xs = [18, 108, 198, 282];

  const points = values.map((val, idx) => ({
    x: xs[idx],
    y: 52 - ((val - minVal) / span) * 40,
    val,
  }));

  return (
    <svg
      viewBox="0 0 300 68"
      className="w-full h-16"
      role="img"
      aria-label={`Form Check trend: ${values.join(', ')}`}
    >
      <line
        x1="12"
        y1="56"
        x2="288"
        y2="56"
        className="stroke-light-outline dark:stroke-dark-outline"
        strokeWidth="1"
      />
      <polyline
        fill="none"
        className="stroke-light-primary dark:stroke-dark-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ')}
      />
      {points.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={idx === 3 ? 4.5 : 3.5}
          fill={idx === 3 ? '#F59E0B' : '#A11D2D'}
        />
      ))}
    </svg>
  );
}
