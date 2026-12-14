"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { InputPanel } from "@/components/InputPanel";
import { FileList } from "@/components/FileList";
import { TemperatureChart } from "@/components/TemperatureChart";
import { DataTable } from "@/components/DataTable";
import { getWeatherFileContent, WeatherFileContent } from "@/lib/api";
import { FileText, AlertCircle, Sparkles } from "lucide-react";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<WeatherFileContent | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchContent = async (filename: string) => {
    setLoadingFile(true);
    setFileError(null);
    try {
      const data = await getWeatherFileContent(filename);
      setFileContent(data);
    } catch (err: any) {
      setFileError(err.message || "Failed to load file content.");
      setFileContent(null);
    } finally {
      setLoadingFile(false);
    }
  };

  const handleSelectFile = (filename: string) => {
    setSelectedFile(filename);
    fetchContent(filename);
  };

  const handleStoreSuccess = (newFilename: string) => {
    setSelectedFile(newFilename);
    setRefreshTrigger((prev) => prev + 1);
    fetchContent(newFilename);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Hero Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-cyan-950/30 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Full-Stack Weather Ingestion & Analytics</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Explore Historical Weather Data & Risk Models
          </h2>
          <p className="text-slate-400 text-sm max-w-3xl mt-1">
            Fetch weather metrics via Open-Meteo, persist raw JSON directly to Google Cloud Storage (GCS) or AWS S3 buckets, and explore temperature trends using client-side cached data files.
          </p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Form & File Browser */}
          <div className="lg:col-span-5 space-y-6">
            <InputPanel onSuccess={handleStoreSuccess} />
            <FileList
              selectedFile={selectedFile}
              onSelectFile={handleSelectFile}
              refreshTrigger={refreshTrigger}
            />
          </div>

          {/* Right Column: Active File Metadata, Chart & Data Table */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active File Header Card */}
            {selectedFile && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 block font-medium uppercase">Active Selected File</span>
                    <h4 className="text-xs font-mono font-semibold text-cyan-300 truncate" title={selectedFile}>
                      {selectedFile}
                    </h4>
                  </div>
                </div>
              </div>
            )}

            {fileError && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{fileError}</span>
              </div>
            )}

            {/* Line Chart */}
            <TemperatureChart data={fileContent} loading={loadingFile} />

            {/* Data Table */}
            <DataTable data={fileContent} loading={loadingFile} />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        InRisk Labs Full-Stack Engineering Case Study &copy; 2026. Built with FastAPI & Next.js.
      </footer>
    </div>
  );
}
