// Weather display functions: turn API data into what the user sees.

import type { Location, WeatherResponse } from "./api.js";

// TYPES

interface WeatherInfo {
  description: string;
  icon: string;
}

type StatusType = "" | "loading";

// WEATHER CODES (Open-Meteo WMO codes)

const weatherInfo: Record<number, WeatherInfo> = {
  0: { description: "Clear sky", icon: "☀️" },
  1: { description: "Mainly clear", icon: "🌤️" },
  2: { description: "Partly cloudy", icon: "⛅" },
  3: { description: "Overcast", icon: "☁️" },
  45: { description: "Foggy", icon: "🌫️" },
  48: { description: "Rime fog", icon: "🌫️" },
  51: { description: "Light drizzle", icon: "🌦️" },
  53: { description: "Drizzle", icon: "🌦️" },
  55: { description: "Heavy drizzle", icon: "🌧️" },
  56: { description: "Freezing drizzle", icon: "🌧️" },
  57: { description: "Heavy freezing drizzle", icon: "🌧️" },
  61: { description: "Light rain", icon: "🌦️" },
  63: { description: "Rain", icon: "🌧️" },
  65: { description: "Heavy rain", icon: "🌧️" },
  66: { description: "Freezing rain", icon: "🌧️" },
  67: { description: "Heavy freezing rain", icon: "🌧️" },
  71: { description: "Light snow", icon: "🌨️" },
  73: { description: "Snow", icon: "❄️" },
  75: { description: "Heavy snow", icon: "❄️" },
  77: { description: "Snow grains", icon: "❄️" },
  80: { description: "Light showers", icon: "🌦️" },
  81: { description: "Showers", icon: "🌧️" },
  82: { description: "Heavy showers", icon: "🌧️" },
  85: { description: "Snow showers", icon: "🌨️" },
  86: { description: "Heavy snow showers", icon: "🌨️" },
  95: { description: "Thunderstorm", icon: "⛈️" },
  96: { description: "Thunderstorm with hail", icon: "⛈️" },
  99: { description: "Thunderstorm with heavy hail", icon: "⛈️" },
};

// HELPERS

// Finds an element or fails with a clear message (instead of "cannot set properties of null")
function getEl(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Missing element: #${id}`);
  }

  return element;
}

export function getWeatherInfo(code: number): WeatherInfo {
  return weatherInfo[code] ?? { description: "Unknown conditions", icon: "🌤️" };
}

export function formatCurrentDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatForecastDay(dateString: string, index: number): string {
  if (index === 0) {
    return "Today";
  }

  // Noon avoids the date shifting a day because of time zones
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
  });
}

function calculateDaylightHours(sunrise: string, sunset: string): string {
  if (!sunrise || !sunset) {
    return "--";
  }

  const milliseconds = new Date(sunset).getTime() - new Date(sunrise).getTime();

  return (milliseconds / (1000 * 60 * 60)).toFixed(1);
}

// CURRENT WEATHER

export function renderCurrentWeather(
  location: Location,
  weather: WeatherResponse,
): void {
  const { current, daily } = weather;
  const { description, icon } = getWeatherInfo(current.weather_code);

  getEl("location-name").textContent = location.country
    ? `${location.name}, ${location.country}`
    : location.name;
  getEl("country-name").textContent = location.country.toUpperCase();
  getEl("city-name").textContent = location.name;
  getEl("current-date").textContent = formatCurrentDate(current.time);

  getEl("current-weather-icon").textContent = icon;
  getEl("weather-description").textContent = description;

  getEl("current-temperature").textContent = String(
    Math.round(current.temperature_2m),
  );
  getEl("feels-like").innerHTML =
    `<span class="feels-temperature">${Math.round(current.apparent_temperature)}</span>` +
    `<span class="feels-unit">°C</span>`;

  getEl("today-high").textContent =
    `${Math.round(daily.temperature_2m_max[0])}°`;
  getEl("today-low").textContent =
    `${Math.round(daily.temperature_2m_min[0])}°`;

  getEl("wind-speed").textContent =
    `${Math.round(current.wind_speed_10m)} km/h`;
  getEl("humidity").textContent =
    `${Math.round(current.relative_humidity_2m)}%`;
  getEl("daylight-hours").textContent =
    `${calculateDaylightHours(daily.sunrise[0], daily.sunset[0])} hrs`;
}

// FIVE-DAY FORECAST

export function renderForecast(weather: WeatherResponse): void {
  const { daily } = weather;
  const forecastGrid = getEl("forecast-grid");

  forecastGrid.innerHTML = "";

  daily.time.forEach((date, index) => {
    const { description, icon } = getWeatherInfo(daily.weather_code[index]);

    const card = document.createElement("article");
    card.className = "forecast-card";

    card.innerHTML = `
            <span class="forecast-day">${formatForecastDay(date, index)}</span>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temperature">
                <span class="forecast-max">${Math.round(daily.temperature_2m_max[index])}°</span>
                <span class="forecast-min">${Math.round(daily.temperature_2m_min[index])}°</span>
            </div>
            <span class="forecast-description">${description}</span>
        `;

    forecastGrid.appendChild(card);
  });
}

// SCREEN STATES

export function showWeatherContent(): void {
  getEl("weather-content").classList.remove("hidden");
  getEl("status-message").classList.add("hidden");
}

export function showStatus(
  title: string,
  message: string,
  type: StatusType = "",
): void {
  const statusMessage = getEl("status-message");

  getEl("status-title").textContent = title;
  getEl("status-text").textContent = message;

  statusMessage.className = "status-message";

  if (type) {
    statusMessage.classList.add(type);
  }

  statusMessage.classList.remove("hidden");
  getEl("weather-content").classList.add("hidden");
}
