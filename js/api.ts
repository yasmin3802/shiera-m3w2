// Open-Meteo API functions

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const REQUEST_TIMEOUT_MS = 10_000;

// TYPES

export interface Location {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface CurrentWeather {
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
  time: string;
}

interface DailyWeather {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weather_code: number[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherResponse {
  current: CurrentWeather;
  daily: DailyWeather;
}

// HELPERS

// One place for every request: handles network failures, timeouts and bad responses
async function fetchJson(url: URL, failureMessage: string): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("The request took too long. Please try again.");
    }

    throw new Error("Network problem. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error(failureMessage);
  }

  return response.json();
}

// Checks the data really has the shape we are about to use
function isWeatherResponse(data: unknown): data is WeatherResponse {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const { current, daily } = data as Record<string, unknown>;

  return (
    typeof current === "object" &&
    current !== null &&
    typeof daily === "object" &&
    daily !== null &&
    Array.isArray((daily as Record<string, unknown>).time)
  );
}

// SEARCH CITY

export async function searchCity(city: string): Promise<Location> {
  const url = new URL(GEOCODING_URL);

  url.searchParams.set("name", city);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const data = (await fetchJson(
    url,
    "Unable to search for the city.",
  )) as GeocodingResponse;
  const match = data.results?.[0];

  if (!match) {
    throw new Error(`We couldn't find "${city}".`);
  }

  return {
    name: match.name,
    country: match.country ?? "",
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

// GET WEATHER

export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherResponse> {
  const url = new URL(WEATHER_URL);

  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
  );
  url.searchParams.set(
    "daily",
    [
      "temperature_2m_max",
      "temperature_2m_min",
      "weather_code",
      "sunrise",
      "sunset",
    ].join(","),
  );
  url.searchParams.set("forecast_days", "5");
  url.searchParams.set("timezone", "auto");

  const data = await fetchJson(url, "Unable to load weather data.");

  if (!isWeatherResponse(data)) {
    throw new Error(
      "The weather service sent unexpected data. Please try again.",
    );
  }

  return data;
}
