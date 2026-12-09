// Main application logic

import { searchCity, getWeather } from "./api.js";
import {
  renderCurrentWeather,
  renderForecast,
  showWeatherContent,
  showStatus,
} from "./render.js";

// SELECT ELEMENTS

// Finds an element or fails with a clear message (instead of "cannot read properties of null")
function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Missing element: #${id}`);
  }

  return element as T;
}

const searchForm = getElement<HTMLFormElement>("search-form");
const cityInput = getElement<HTMLInputElement>("city-input");
const clearSearch = getElement<HTMLButtonElement>("clear-search");

// LOAD WEATHER

// Each search gets a number. If a newer search starts, older results are ignored,
// so a slow earlier request can never overwrite a newer one.
let latestRequest = 0;

async function loadWeather(city: string): Promise<void> {
  const requestId = ++latestRequest;
  const cityName = city.trim();

  if (!cityName) {
    showStatus("Enter a city", "Please enter a city name to search.");
    return;
  }

  showStatus(
    "Finding your weather...",
    "Please wait while we load the latest conditions.",
    "loading",
  );

  try {
    const location = await searchCity(cityName);
    const weather = await getWeather(location.latitude, location.longitude);

    if (requestId !== latestRequest) return; // a newer search replaced this one

    renderCurrentWeather(location, weather);
    renderForecast(weather);
    showWeatherContent();
  } catch (error: unknown) {
    if (requestId !== latestRequest) return;

    showStatus(
      "Something went wrong",
      error instanceof Error ? error.message : "Unable to load weather data.",
    );
  }
}

// HANDLE SEARCH

searchForm.addEventListener("submit", async (event: SubmitEvent) => {
  event.preventDefault();
  await loadWeather(cityInput.value);
});

// CLEAR SEARCH

clearSearch.addEventListener("click", () => {
  cityInput.value = "";
  cityInput.focus();
});

// LOAD DEFAULT CITY

void loadWeather("Addis Ababa");
