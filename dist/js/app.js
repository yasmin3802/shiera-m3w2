// Main application logic
import { searchCity, getWeather } from "./api.js";
import { renderCurrentWeather, renderForecast, showWeatherContent, showStatus } from "./render.js";
//  SELECT ELEMENTS 
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const clearSearch = document.getElementById("clear-search");
//  LOAD WEATHER 
async function loadWeather(city) {
    const cityName = city.trim();
    if (!cityName) {
        showStatus("Enter a city", "Please enter a city name to search.");
        return;
    }
    showStatus("Finding your weather...", "Please wait while we load the latest conditions.", "loading");
    try {
        const location = await searchCity(cityName);
        const weather = await getWeather(location.latitude, location.longitude);
        renderCurrentWeather(location, weather);
        renderForecast(weather);
        showWeatherContent();
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Unable to load weather data.";
        showStatus("Something went wrong", message);
    }
}
//  HANDLE SEARCH 
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await loadWeather(cityInput.value);
});
//  CLEAR SEARCH 
clearSearch.addEventListener("click", () => {
    cityInput.value = "";
    cityInput.focus();
});
//  LOAD DEFAULT CITY 
loadWeather("Addis Ababa");
