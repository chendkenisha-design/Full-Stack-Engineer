"use client";

import React, { useState } from "react";
import { Table, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { WeatherFileContent } from "@/lib/api";

interface DataTableProps {
  data: WeatherFileContent | null;
  loading: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({ data, loading }) => {
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  if (loading) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-center min-h-[250px]">
        <span className="text-xs text-slate-400">Loading table data...</span>
      </div>
    );
  }

  if (!data || !data.daily || !data.daily.time || data.daily.time.length === 0) {
    return null;
  }

  const rows = data.daily.time.map((dateStr, idx) => ({
    date: dateStr,
    temp_max: data.daily.temperature_2m_max[idx],
    temp_min: data.daily.temperature_2m_min[idx],
    apparent_max: data.daily.apparent_temperature_max[idx],
    apparent_min: data.daily.apparent_temperature_min[idx],
  }));

  const totalRows = rows.length;
  const totalPages = Math.ceil(totalRows / pageSize);

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRows = rows.slice(startIndex, startIndex + pageSize);

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleDownloadCSV = () => {
    const headers = ["Date", "Max Temp (°C)", "Min Temp (°C)", "Apparent Max (°C)", "Apparent Min (°C)"];
    const csvRows = [headers.join(",")];

    rows.forEach((r) => {
      csvRows.push([r.date, r.temp_max, r.temp_min, r.apparent_max, r.apparent_min].join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weather_data_${data.latitude}_${data.longitude}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Table Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <Table className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-100">Daily Variables Table</h3>
          <span className="text-xs text-slate-400 font-mono">({totalRows} entries)</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 flex items-center space-x-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>

          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-medium border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-rose-400">Max Temp (°C)</th>
              <th className="py-3 px-4 text-cyan-400">Min Temp (°C)</th>
              <th className="py-3 px-4 text-amber-400">Apparent Max (°C)</th>
              <th className="py-3 px-4 text-indigo-400">Apparent Min (°C)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {paginatedRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30 transition-colors font-mono">
                <td className="py-2.5 px-4 font-semibold text-slate-300">{row.date}</td>
                <td className="py-2.5 px-4 font-bold text-rose-300">{row.temp_max}°C</td>
                <td className="py-2.5 px-4 font-bold text-cyan-300">{row.temp_min}°C</td>
                <td className="py-2.5 px-4 text-amber-300">{row.apparent_max}°C</td>
                <td className="py-2.5 px-4 text-indigo-300">{row.apparent_min}°C</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between mt-4 text-xs text-slate-400">
        <div>
          Showing <span className="font-semibold text-slate-200">{startIndex + 1}</span> to{" "}
          <span className="font-semibold text-slate-200">{Math.min(startIndex + pageSize, totalRows)}</span> of{" "}
          <span className="font-semibold text-slate-200">{totalRows}</span> rows
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span>
            Page <span className="font-semibold text-slate-200">{currentPage}</span> of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
