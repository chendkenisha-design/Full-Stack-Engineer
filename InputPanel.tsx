"use client";

import React, { useState } from "react";
import { Search, MapPin, Calendar, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { storeWeatherData } from "@/lib/api";

interface InputPanelProps {
  onSuccess: (filename: string) => void;
}

const PRESETS = [
  { name: "New York", lat: 40.7128, lon: -74.0060 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  { name: "Zurich", lat: 47.3769, lon: 8.5417 },
];

export const InputPanel: React.FC<InputPanelProps> = ({ onSuccess }) => {
  // Default to past 14 days
  const today = new Date();
  const defaultEndDate = new Date(today);
  defaultEndDate.setDate(today.getDate() - 2);

  const defaultStartDate = new Date(defaultEndDate);
  defaultStartDate.setDate(defaultEndDate.getDate() - 14);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const [latitude, setLatitude] = useState<string>("40.7128");
  const [longitude, setLongitude] = useState<string>("-74.0060");
  const [startDate, setStartDate] = useState<string>(formatDate(defaultStartDate));
  const [endDate, setEndDate] = useState<string>(formatDate(defaultEndDate));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successFile, setSuccessFile] = useState<string | null>(null);

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setLatitude(preset.lat.toString());
    setLongitude(preset.lon.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessFile(null);

    const latNum = parseFloat(latitude);
    const lonNum = parseFloat(longitude);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setError("Latitude must be a valid number between -90 and 90.");
      return;
    }

    if (isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      setError("Longitude must be a valid number between -180 and 180.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Please select both start date and end date.");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    if (diffDays > 31) {
      setError(`Selected date range (${diffDays} days) exceeds maximum allowed range of 31 days.`);
      return;
    }

    setLoading(true);
    try {
      const res = await storeWeatherData({
        latitude: latNum,
        longitude: lonNum,
        start_date: startDate,
        end_date: endDate,
      });

      setSuccessFile(res.file);
      onSuccess(res.file);
    } catch (err: any) {
      setError(err.message || "Failed to store weather data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      <div className="flex items-center space-x-2 mb-4">
        <MapPin className="w-5 h-5 text-cyan-400" />
        <h2 className="text-base font-semibold text-slate-100">Fetch & Store Weather Data</h2>
      </div>

      {/* Quick Presets */}
      <div className="mb-4">
        <label className="text-xs text-slate-400 font-medium mb-1.5 block">Popular Locations</label>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p)}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1 block">Latitude (°)</label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-90 to 90"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              required
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-medium mb-1 block">Longitude (°)</label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-180 to 180"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1 block flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Start Date</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              required
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-medium mb-1 block flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>End Date</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              required
            />
          </div>
        </div>

        <p className="text-[11px] text-slate-400">
          * Maximum range allowed is 31 days per request.
        </p>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successFile && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Stored to Cloud Storage!</span>
              <code className="text-[11px] text-emerald-300 break-all">{successFile}</code>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Fetching & Storing...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Fetch & Store Weather Data</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
