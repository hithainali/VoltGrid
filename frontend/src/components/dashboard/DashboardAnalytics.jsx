
import { useEffect, useState } from 'react';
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

import { api } from '../../services/api';
import './DashboardAnalytics.css';

const RANGE_DAYS = {
  '7D': 7,
  '30D': 30,
  '90D': 90,
};

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="vg-chart-tooltip">
        <p>{label}</p>
        <strong>
          {Number(payload[0].value).toLocaleString()}
          {unit}
        </strong>
      </div>
    );
  }

  return null;
};

function DashboardAnalytics() {
  const [dateRange, setDateRange] = useState('7D');
  const [fleetData, setFleetData] = useState([]);
  const [energyData, setEnergyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fleetSummary, setFleetSummary] = useState({
    active: 0,
    total: 0,
    percentage: 0,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      setLoading(true);
      setError('');

      try {
        const [vehicles, energy] = await Promise.all([
          api.getVehicles(),
          api.getEnergyAnalytics(RANGE_DAYS[dateRange]),
        ]);

        if (cancelled) return;

        const activeVehicles = vehicles.filter(
          (vehicle) => vehicle.status === 'IN_USE'
        ).length;

        setFleetData(
          vehicles.map((vehicle) => ({
            day: vehicle.vehicleCode,
            utilization: vehicle.status === 'IN_USE' ? 100 : 0,
          }))
        );

        setEnergyData(
          energy.map((entry) => {
            const [year, month, day] = entry.date.split('-');
            const date = new Date(
              Number(year),
              Number(month) - 1,
              Number(day)
            );

            return {
              day: date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              }),
              consumption: Number(entry.energyConsumedKwh),
            };
          })
        );

        setFleetSummary({
          active: activeVehicles,
          total: vehicles.length,
          percentage: vehicles.length
            ? (activeVehicles / vehicles.length) * 100
            : 0,
        });
      } catch {
        if (!cancelled) {
          setError('Unable to load analytics. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, [dateRange]);

  const totalEnergy = energyData.reduce(
    (total, entry) => total + entry.consumption,
    0
  );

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

      {error && (
        <p role="alert">{error}</p>
      )}

      <div className="vg-chart-grid">
        <article className="vg-chart-card">
          <div className="vg-chart-header">
            <div className="vg-chart-title-group">
              <div className="vg-chart-icon fleet-chart-icon">
                <Activity size={18} />
              </div>

              <div>
                <h3>Fleet Utilization</h3>
                <p>Current vehicle deployment by vehicle</p>
              </div>
            </div>

            <button className="vg-chart-menu" type="button">
              <ChevronDown size={17} />
            </button>
          </div>

          <div className="vg-chart-summary">
            <strong>{fleetSummary.percentage.toFixed(1)}%</strong>
            <span>{fleetSummary.active}/{fleetSummary.total}</span>
            <span>vehicles in use</span>
          </div>

          <div className="vg-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={fleetData}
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
            Vehicles currently in use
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
                <p>Recorded charging energy by day</p>
              </div>
            </div>

            <button className="vg-chart-menu" type="button">
              <ChevronDown size={17} />
            </button>
          </div>

          <div className="vg-chart-summary">
            <strong>
              {totalEnergy.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })} kWh
            </strong>
            <span>Recorded</span>
            <span>selected period</span>
          </div>

          <div className="vg-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={energyData}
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
                  interval={dateRange === '90D' ? 6 : dateRange === '30D' ? 2 : 0}
                />

                <YAxis
                  tick={{ fill: '#84988C', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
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

      {loading && (
        <p>Loading operational analytics...</p>
      )}
    </section>
  );
}

export default DashboardAnalytics;
