// Open-Meteo API functions

const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast";


//  TYPES 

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


//  SEARCH CITY 

export async function searchCity(
    city: string
): Promise<Location> {

    const url = new URL(GEOCODING_URL);

    url.searchParams.set("name", city);
    url.searchParams.set("count", "1");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for the city.");
    }

    const data =
        (await response.json()) as GeocodingResponse;

    if (!data.results || data.results.length === 0) {
        throw new Error(`We couldn't find "${city}".`);
    }

    const location = data.results[0];

    return {
        name: location.name,
        country: location.country ?? "",
        latitude: location.latitude,
        longitude: location.longitude
    };
}


// GET WEATHER 

export async function getWeather(
    latitude: number,
    longitude: number
): Promise<WeatherResponse> {

    const url = new URL(WEATHER_URL);

    url.searchParams.set("latitude", latitude.toString());
    url.searchParams.set("longitude", longitude.toString());

    url.searchParams.set(
        "current",
        [
            "temperature_2m",
            "apparent_temperature",
            "relative_humidity_2m",
            "wind_speed_10m",
            "weather_code"
        ].join(",")
    );

    url.searchParams.set(
        "daily",
        [
            "temperature_2m_max",
            "temperature_2m_min",
            "weather_code",
            "sunrise",
            "sunset"
        ].join(",")
    );

    url.searchParams.set("forecast_days", "5");
    url.searchParams.set("timezone", "auto");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load weather data.");
    }

    return (await response.json()) as WeatherResponse;
}