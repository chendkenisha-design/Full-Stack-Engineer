"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { WeatherFileContent } from "@/lib/api";
import { TrendingUp, Thermometer, Eye, EyeOff } from "lucide-react";

interface TemperatureChartProps {
  data: WeatherFileContent | null;
  loading: boolean;
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({ data, loading }) => {
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [showMax, setShowMax] = useState(true);
  const [showMin, setShowMin] = useState(true);
  const [showApparentMax, setShowApparentMax] = useState(false);
  const [showApparentMin, setShowApparentMin] = useState(false);

  if (loading) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-center min-h-[360px]">
        <div className="flex flex-col items-center space-y-2 text-slate-400 text-sm">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading temperature chart data...</span>
        </div>
      </div>
    );
  }

  if (!data || !data.daily || !data.daily.time || data.daily.time.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col items-center justify-center min-h-[360px] text-slate-500">
        <TrendingUp className="w-10 h-10 mb-2 text-slate-700" />
        <span className="text-sm font-medium">Select a stored weather file to display line charts.</span>
      </div>
    );
  }

  const convertTemp = (celsius: number) => {
    if (unit === "F") {
      return parseFloat(((celsius * 9) / 5 + 32).toFixed(1));
    }
    return celsius;
  };

  const chartData = data.daily.time.map((dateStr, idx) => ({
    date: dateStr,
    temp_max: convertTemp(data.daily.temperature_2m_max[idx]),
    temp_min: convertTemp(data.daily.temperature_2m_min[idx]),
    apparent_max: convertTemp(data.daily.apparent_temperature_max[idx]),
    apparent_min: convertTemp(data.daily.apparent_temperature_min[idx]),
  }));

  // Statistics calculation
  const allMaxs = chartData.map((d) => d.temp_max);
  const allMins = chartData.map((d) => d.temp_min);
  const highestMax = Math.max(...allMaxs);
  const lowestMin = Math.min(...allMins);
  const avgMax = (allMaxs.reduce((a, b) => a + b, 0) / allMaxs.length).toFixed(1);

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-semibold text-slate-100">Temperature Trends</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Latitude: {data.latitude}° | Longitude: {data.longitude}° | Timezone: {data.timezone || "UTC"}
          </p>
        </div>

        {/* Unit & Toggle Controls */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
            <button
              type="button"
              onClick={() => setUnit("C")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                unit === "C" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => setUnit("F")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                unit === "F" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 block font-medium">Highest Max</span>
          <span className="text-lg font-bold text-rose-400 font-mono">
            {highestMax}°{unit}
          </span>
        </div>
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 block font-medium">Lowest Min</span>
          <span className="text-lg font-bold text-cyan-400 font-mono">
            {lowestMin}°{unit}
          </span>
        </div>
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 block font-medium">Average Max</span>
          <span className="text-lg font-bold text-amber-400 font-mono">
            {avgMax}°{unit}
          </span>
        </div>
      </div>

      {/* Series Toggles */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => setShowMax(!showMax)}
          className={`text-xs px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-colors ${
            showMax
              ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
              : "bg-slate-950 text-slate-500 border-slate-800 opacity-60"
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
          <span>Max Temp</span>
        </button>

        <button
          type="button"
          onClick={() => setShowMin(!showMin)}
          className={`text-xs px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-colors ${
            showMin
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-950 text-slate-500 border-slate-800 opacity-60"
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
          <span>Min Temp</span>
        </button>

        <button
          type="button"
          onClick={() => setShowApparentMax(!showApparentMax)}
          className={`text-xs px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-colors ${
            showApparentMax
              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
              : "bg-slate-950 text-slate-500 border-slate-800 opacity-60"
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
          <span>Apparent Max</span>
        </button>

        <button
          type="button"
          onClick={() => setShowApparentMin(!showApparentMin)}
          className={`text-xs px-2.5 py-1 rounded-lg border flex items-center space-x-1.5 transition-colors ${
            showApparentMin
              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
              : "bg-slate-950 text-slate-500 border-slate-800 opacity-60"
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
          <span>Apparent Min</span>
        </button>
      </div>

      {/* Chart */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
            <YAxis stroke="#64748b" tick={{ fontSize: 11 }} unit={`°${unit}`} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                borderColor: "#334155",
                borderRadius: "0.75rem",
                color: "#f8fafc",
                fontSize: "12px",
                boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)",
              }}
              labelStyle={{ fontWeight: "bold", color: "#38bdf8", marginBottom: "4px" }}
            />
            {showMax && (
              <Line
                type="monotone"
                dataKey="temp_max"
                name={`Max Temp (°${unit})`}
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#f43f5e" }}
                activeDot={{ r: 6 }}
              />
            )}
            {showMin && (
              <Line
                type="monotone"
                dataKey="temp_min"
                name={`Min Temp (°${unit})`}
                stroke="#38bdf8"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#38bdf8" }}
                activeDot={{ r: 6 }}
              />
            )}
            {showApparentMax && (
              <Line
                type="monotone"
                dataKey="apparent_max"
                name={`Apparent Max (°${unit})`}
                stroke="#fbbf24"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            )}
            {showApparentMin && (
              <Line
                type="monotone"
                dataKey="apparent_min"
                name={`Apparent Min (°${unit})`}
                stroke="#818cf8"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
