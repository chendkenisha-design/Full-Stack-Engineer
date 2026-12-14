"use client";

import React, { useEffect, useState } from "react";
import { Folder, RefreshCw, HardDrive, FileJson, Search, Loader2 } from "lucide-react";
import { listWeatherFiles, StoredFile } from "@/lib/api";

interface FileListProps {
  selectedFile: string | null;
  onSelectFile: (filename: string) => void;
  refreshTrigger: number;
}

export const FileList: React.FC<FileListProps> = ({
  selectedFile,
  onSelectFile,
  refreshTrigger,
}) => {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listWeatherFiles();
      setFiles(res.files || []);
      // If no file is selected yet and files exist, select the newest file automatically
      if (!selectedFile && res.files && res.files.length > 0) {
        onSelectFile(res.files[0].name);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load files.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [refreshTrigger]);

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm flex flex-col h-full min-h-[380px]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Folder className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-100">Stored Files</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
            {files.length}
          </span>
        </div>

        <button
          type="button"
          onClick={fetchFiles}
          disabled={loading}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50"
          title="Refresh files list"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-cyan-400" : ""}`} />
        </button>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by lat, lon, date..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* File Items */}
      <div className="flex-1 overflow-y-auto max-h-[340px] pr-1 space-y-2 custom-scrollbar">
        {loading && files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-xs">
            <Loader2 className="w-5 h-5 animate-spin mb-2 text-cyan-400" />
            <span>Loading stored files...</span>
          </div>
        ) : error ? (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-xs text-center">
            <HardDrive className="w-8 h-8 text-slate-700 mb-2" />
            <span>No weather files found in bucket.</span>
            <span className="text-[11px] text-slate-600 mt-1">Use the panel above to fetch & store data.</span>
          </div>
        ) : (
          filteredFiles.map((file) => {
            const isSelected = selectedFile === file.name;
            return (
              <button
                key={file.name}
                type="button"
                onClick={() => onSelectFile(file.name)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start space-x-3 group ${
                  isSelected
                    ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-300 shadow-sm"
                    : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-300"
                }`}
              >
                <FileJson className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isSelected ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-400"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-medium truncate" title={file.name}>
                    {file.name}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span>{formatDate(file.created_at)}</span>
                    <div className="flex items-center space-x-1.5">
                      <span>{formatSize(file.size)}</span>
                      {file.storage_type && (
                        <span className="px-1.5 py-0.2 text-[9px] rounded font-semibold bg-slate-800 text-slate-400">
                          {file.storage_type}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
