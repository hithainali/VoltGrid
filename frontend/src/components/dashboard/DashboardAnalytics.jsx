
import { useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {
  Activity,
  Zap,
  ChevronDown,
} from 'lucide-react';

import './DashboardAnalytics.css';

const FLEET_DATA = {
  '7D': [
    { day: 'Mon', utilization: 68 },
    { day: 'Tue', utilization: 74 },
    { day: 'Wed', utilization: 71 },
    { day: 'Thu', utilization: 82 },
    { day: 'Fri', utilization: 78 },
    { day: 'Sat', utilization: 88 },
    { day: 'Sun', utilization: 84 },
  ],
  '30D': [
    { day: 'Week 1', utilization: 62 },
    { day: 'Week 2', utilization: 70 },
    { day: 'Week 3', utilization: 76 },
    { day: 'Week 4', utilization: 84 },
  ],
  '90D': [
    { day: 'Oct', utilization: 58 },
    { day: 'Nov', utilization: 69 },
    { day: 'Dec', utilization: 84 },
  ],
};

const ENERGY_DATA = [
  { day: 'Mon', consumption: 420 },
  { day: 'Tue', consumption: 510 },
  { day: 'Wed', consumption: 465 },
  { day: 'Thu', consumption: 590 },
  { day: 'Fri', consumption: 540 },
  { day: 'Sat', consumption: 680 },
  { day: 'Sun', consumption: 610 },
];

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="vg-chart-tooltip">
        <p>{label}</p>
        <strong>
          {payload[0].value.toLocaleString()}
          {unit}
        </strong>
      </div>
    );
  }

  return null;
};

function DashboardAnalytics() {
  const [dateRange, setDateRange] = useState('7D');

  return (
    <section className="vg-analytics">
      <div className="vg-section-heading">
        <div>
          <p className="vg-section-eyebrow">PERFORMANCE</p>
          <h2>Operational Analytics</h2>
          <p className="vg-section-subtitle">
            Monitor fleet efficiency and energy consumption.
          </p>
        </div>

        <div className="vg-analytics-range">
          {['7D', '30D', '90D'].map((range) => (
            <button
              key={range}
              type="button"
              className={dateRange === range ? 'active' : ''}
              onClick={() => setDateRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="vg-chart-grid">
        <article className="vg-chart-card">
          <div className="vg-chart-header">
            <div className="vg-chart-title-group">
              <div className="vg-chart-icon fleet-chart-icon">
                <Activity size={18} />
              </div>

              <div>
                <h3>Fleet Utilization</h3>
                <p>Vehicle usage across your fleet</p>
              </div>
            </div>

            <button className="vg-chart-menu" type="button">
              <ChevronDown size={17} />
            </button>
          </div>

          <div className="vg-chart-summary">
            <strong>84.6%</strong>
            <span className="vg-chart-positive">↑ 6.8%</span>
            <span>vs previous period</span>
          </div>

          <div className="vg-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={FLEET_DATA[dateRange]}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="fleetGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#39C995" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#39C995" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#2C3B32"
                  strokeDasharray="3 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  tick={{ fill: '#84988C', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                />

                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#84988C', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value}%`}
                />

                <Tooltip
                  content={<CustomTooltip unit="%" />}
                  cursor={{ stroke: '#52665A', strokeDasharray: '4 4' }}
                />

                <Area
                  type="monotone"
                  dataKey="utilization"
                  stroke="#39C995"
                  strokeWidth={2.5}
                  fill="url(#fleetGradient)"
                  activeDot={{
                    r: 5,
                    fill: '#39C995',
                    stroke: '#19241F',
                    strokeWidth: 3,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="vg-chart-legend">
            <span className="vg-legend-dot fleet-dot" />
            Fleet utilization
          </div>
        </article>

        <article className="vg-chart-card">
          <div className="vg-chart-header">
            <div className="vg-chart-title-group">
              <div className="vg-chart-icon energy-chart-icon">
                <Zap size={18} />
              </div>

              <div>
                <h3>Energy Consumption</h3>
                <p>Daily energy usage across operations</p>
              </div>
            </div>

            <button className="vg-chart-menu" type="button">
              <ChevronDown size={17} />
            </button>
          </div>

          <div className="vg-chart-summary">
            <strong>3,815 kWh</strong>
            <span className="vg-chart-positive">↑ 4.2%</span>
            <span>this week</span>
          </div>

          <div className="vg-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ENERGY_DATA}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#2C3B32"
                  strokeDasharray="3 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  tick={{ fill: '#84988C', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                />

                <YAxis
                  tick={{ fill: '#84988C', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value}`}
                />

                <Tooltip
                  content={<CustomTooltip unit=" kWh" />}
                  cursor={{ fill: 'rgba(57, 201, 149, 0.06)' }}
                />

                <Bar
                  dataKey="consumption"
                  fill="#55B8E8"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={35}
                  activeBar={{ fill: '#39C995' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="vg-chart-legend">
            <span className="vg-legend-dot energy-dot" />
            Energy consumed
          </div>
        </article>
      </div>
    </section>
  );
}

export default DashboardAnalytics;
