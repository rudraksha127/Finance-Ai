'use client';

import React, { useMemo } from 'react';
import type { CandleBar } from '@trader-king/contracts';
import type { EChartsOption } from 'echarts';
import { EChartsBox } from './echarts-box';

export function Sparkline({
  values,
  positive = true,
  height = 38,
}: {
  values: number[];
  positive?: boolean;
  height?: number;
}) {
  const color = positive ? '#1AD079' : '#F87171';
  const option: EChartsOption = useMemo(
    () => ({
      animation: false,
      grid: { left: 2, right: 2, top: 4, bottom: 2 },
      xAxis: { type: 'category', show: false, data: values.map((_, i) => i) },
      yAxis: {
        type: 'value',
        show: false,
        min: Math.min(...values) * 0.998,
        max: Math.max(...values) * 1.002,
      },
      series: [
        {
          type: 'line',
          data: values,
          smooth: true,
          symbol: 'none',
          lineStyle: { color, width: 2 },
          areaStyle: {
            color: new (require('echarts').graphic.LinearGradient)(0, 0, 0, 1, [
              { offset: 0, color: positive ? 'rgba(26,208,121,0.32)' : 'rgba(248,113,113,0.32)' },
              { offset: 1, color: 'rgba(0,0,0,0)' },
            ]),
          },
        },
      ],
    }),
    [values, positive, color],
  );

  return <EChartsBox option={option} height={height} />;
}

export function CandlestickChart({
  candles,
  height = 280,
  showEma = true,
}: {
  candles: CandleBar[];
  height?: number;
  showEma?: boolean;
}) {
  const option: EChartsOption = useMemo(() => {
    const times = candles.map((c) => {
      const d = new Date(c.timestamp);
      return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
    });
    const ohlc = candles.map((c) => [c.open, c.close, c.low, c.high]);
    const ema = candles.map((c) => c.ema20 ?? c.close);
    const volumes = candles.map((c) => ({
      value: c.volume,
      itemStyle: { color: c.close >= c.open ? 'rgba(26, 208, 121, 0.45)' : 'rgba(248, 113, 113, 0.45)' },
    }));

    return {
      animation: true,
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0D1522',
        borderColor: 'rgba(244,184,64,0.4)',
        textStyle: { color: '#F8FAFC', fontSize: 12 },
      },
      axisPointer: { link: [{ xAxisIndex: 'all' }] },
      grid: [
        { left: 10, right: 56, top: 14, height: '62%' },
        { left: 10, right: 56, top: '76%', height: '16%' },
      ],
      xAxis: [
        {
          type: 'category',
          data: times,
          boundaryGap: true,
          axisLine: { lineStyle: { color: '#1E293B' } },
          axisLabel: { show: false },
          splitLine: { show: false },
        },
        {
          type: 'category',
          gridIndex: 1,
          data: times,
          boundaryGap: true,
          axisLine: { lineStyle: { color: '#1E293B' } },
          axisLabel: { color: '#64748B', fontSize: 10 },
          splitLine: { show: false },
        },
      ],
      yAxis: [
        {
          scale: true,
          position: 'right',
          axisLabel: { color: '#94A3B8', fontSize: 10 },
          splitLine: { lineStyle: { color: 'rgba(30,41,59,0.55)', type: 'dashed' } },
        },
        {
          scale: true,
          gridIndex: 1,
          axisLabel: { show: false },
          axisLine: { show: false },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'Price',
          type: 'candlestick',
          data: ohlc,
          itemStyle: {
            color: '#1AD079',
            color0: '#F87171',
            borderColor: '#1AD079',
            borderColor0: '#F87171',
          },
        },
        ...(showEma
          ? [
              {
                name: 'EMA 20',
                type: 'line' as const,
                data: ema,
                smooth: true,
                symbol: 'none',
                lineStyle: { color: '#F4B840', width: 1.5 },
              },
            ]
          : []),
        {
          name: 'Volume',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: volumes,
        },
      ],
    };
  }, [candles, showEma]);

  return <EChartsBox option={option} height={height} />;
}

export function LineAreaChart({
  labels,
  series,
  height = 220,
}: {
  labels: string[];
  series: Array<{ name: string; data: number[]; color: string }>;
  height?: number;
}) {
  const option: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0D1522',
        borderColor: 'rgba(244,184,64,0.35)',
        textStyle: { color: '#F8FAFC', fontSize: 12 },
      },
      grid: { left: 48, right: 16, top: 18, bottom: 26 },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: '#1E293B' } },
        axisLabel: { color: '#64748B', fontSize: 10 },
      },
      yAxis: {
        type: 'value',
        scale: true,
        axisLabel: { color: '#94A3B8', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(30,41,59,0.55)', type: 'dashed' } },
      },
      series: series.map((s) => ({
        name: s.name,
        type: 'line',
        data: s.data,
        smooth: true,
        symbol: 'none',
        lineStyle: { color: s.color, width: 2 },
        areaStyle: { opacity: 0.14, color: s.color },
      })),
    }),
    [labels, series],
  );

  return <EChartsBox option={option} height={height} />;
}

export function DonutChart({
  slices,
  centerTitle,
  centerSubtitle,
  height = 200,
}: {
  slices: Array<{ name: string; value: number; color: string }>;
  centerTitle: string;
  centerSubtitle: string;
  height?: number;
}) {
  const option: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0D1522',
        borderColor: 'rgba(244,184,64,0.35)',
        textStyle: { color: '#F8FAFC', fontSize: 12 },
      },
      series: [
        {
          type: 'pie',
          radius: ['58%', '82%'],
          avoidLabelOverlap: true,
          label: { show: false },
          data: slices.map((s) => ({
            name: s.name,
            value: s.value,
            itemStyle: { color: s.color },
          })),
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: '41%',
          style: {
            text: centerTitle,
            fill: '#F8FAFC',
            fontSize: 18,
            fontWeight: 700,
          },
        },
        {
          type: 'text',
          left: 'center',
          top: '55%',
          style: {
            text: centerSubtitle,
            fill: '#94A3B8',
            fontSize: 11,
          },
        },
      ],
    }),
    [slices, centerTitle, centerSubtitle],
  );

  return <EChartsBox option={option} height={height} />;
}
