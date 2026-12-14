export interface WeatherStorePayload {
  latitude: number;
  longitude: number;
  start_date: string;
  end_date: string;
}

export interface StoredFile {
  name: string;
  size: number;
  created_at: string;
  storage_type?: string;
}

export interface DailyWeatherData {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
}

export interface WeatherFileContent {
  latitude: number;
  longitude: number;
  generationtime_ms?: number;
  utc_offset_seconds?: number;
  timezone?: string;
  timezone_abbreviation?: string;
  elevation?: number;
  daily_units?: {
    time: string;
    temperature_2m_max: string;
    temperature_2m_min: string;
    apparent_temperature_max: string;
    apparent_temperature_min: string;
  };
  daily: DailyWeatherData;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function storeWeatherData(payload: WeatherStorePayload): Promise<{ status: string; file: string; message?: string }> {
  const response = await fetch(`${API_BASE_URL}/store-weather-data`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "Failed to store weather data." }));
    throw new Error(errorData.detail || `Server returned ${response.status}`);
  }

  return response.json();
}

export async function listWeatherFiles(): Promise<{ status: string; files: StoredFile[]; count: number }> {
  const response = await fetch(`${API_BASE_URL}/list-weather-files`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "Failed to list stored files." }));
    throw new Error(errorData.detail || `Server returned ${response.status}`);
  }

  return response.json();
}

export async function getWeatherFileContent(filename: string): Promise<WeatherFileContent> {
  const response = await fetch(`${API_BASE_URL}/weather-file-content/${encodeURIComponent(filename)}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`File '${filename}' not found on server.`);
    }
    const errorData = await response.json().catch(() => ({ detail: "Failed to fetch file content." }));
    throw new Error(errorData.detail || `Server returned ${response.status}`);
  }

  return response.json();
}
