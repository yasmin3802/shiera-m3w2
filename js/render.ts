// Weather display functions


//  TYPES 

interface WeatherInfo {
    description: string;
    icon: string;
}

type WeatherCode = number;

interface Location {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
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

interface WeatherResponse {
    current: CurrentWeather;
    daily: DailyWeather;
}


//  WEATHER INFORMATION 

const weatherInfo: Record<WeatherCode, WeatherInfo> = {

    0: {
        description: "Clear sky",
        icon: "☀️"
    },

    1: {
        description: "Mainly clear",
        icon: "🌤️"
    },

    2: {
        description: "Partly cloudy",
        icon: "⛅"
    },

    3: {
        description: "Overcast",
        icon: "☁️"
    },

    45: {
        description: "Foggy",
        icon: "🌫️"
    },

    48: {
        description: "Rime fog",
        icon: "🌫️"
    },

    51: {
        description: "Light drizzle",
        icon: "🌦️"
    },

    53: {
        description: "Drizzle",
        icon: "🌦️"
    },

    55: {
        description: "Heavy drizzle",
        icon: "🌧️"
    },

    61: {
        description: "Light rain",
        icon: "🌦️"
    },

    63: {
        description: "Rain",
        icon: "🌧️"
    },

    65: {
        description: "Heavy rain",
        icon: "🌧️"
    },

    71: {
        description: "Light snow",
        icon: "🌨️"
    },

    73: {
        description: "Snow",
        icon: "❄️"
    },

    75: {
        description: "Heavy snow",
        icon: "❄️"
    },

    80: {
        description: "Light showers",
        icon: "🌦️"
    },

    81: {
        description: "Showers",
        icon: "🌧️"
    },

    82: {
        description: "Heavy showers",
        icon: "🌧️"
    },

    95: {
        description: "Thunderstorm",
        icon: "⛈️"
    },

    96: {
        description: "Thunderstorm with hail",
        icon: "⛈️"
    },

    99: {
        description: "Thunderstorm with heavy hail",
        icon: "⛈️"
    }
};


//  GET WEATHER INFORMATION

export function getWeatherInfo(
    code: number
): WeatherInfo {

    return weatherInfo[code] ?? {
        description: "Unknown conditions",
        icon: "🌤️"
    };
}


//  FORMAT CURRENT DATE 

export function formatCurrentDate(
    dateString: string
): string {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
}


// FORMAT FORECAST DAY 

function formatForecastDay(
    dateString: string,
    index: number
): string {

    const date = new Date(`${dateString}T12:00:00`);

    if (index === 0) {
        return "Today";
    }

    return date.toLocaleDateString("en-US", {
        weekday: "short"
    });
}


// CALCULATE DAYLIGHT HOURS 

function calculateDaylightHours(
    sunrise: string,
    sunset: string
): string {

    if (!sunrise || !sunset) {
        return "--";
    }

    const sunriseTime = new Date(sunrise);
    const sunsetTime = new Date(sunset);

    const difference =
        sunsetTime.getTime() - sunriseTime.getTime();

    const hours =
        difference / (1000 * 60 * 60);

    return hours.toFixed(1);
}


//  UPDATE CURRENT WEATHER

export function renderCurrentWeather(
    location: Location,
    weather: WeatherResponse
): void {

    const current = weather.current;
    const daily = weather.daily;

    const weatherData =
        getWeatherInfo(current.weather_code);


    document.getElementById(
        "location-name"
    )!.textContent =
        `${location.name}${location.country ? `, ${location.country}` : ""}`;


    document.getElementById(
        "country-name"
    )!.textContent =
        location.country
            ? location.country.toUpperCase()
            : "";


    document.getElementById(
        "city-name"
    )!.textContent =
        location.name;


    document.getElementById(
        "current-date"
    )!.textContent =
        formatCurrentDate(current.time);


    document.getElementById(
        "current-weather-icon"
    )!.textContent =
        weatherData.icon;


    document.getElementById(
        "weather-description"
    )!.textContent =
        weatherData.description;


    document.getElementById(
        "current-temperature"
    )!.textContent =
        Math.round(current.temperature_2m).toString();


    document.getElementById(
        "feels-like"
    )!.innerHTML =
        `<span class="feels-temperature">${Math.round(current.apparent_temperature)}</span><span class="feels-unit">°C</span>`;


    document.getElementById(
        "today-high"
    )!.textContent =
        `${Math.round(daily.temperature_2m_max[0])}°`;


    document.getElementById(
        "today-low"
    )!.textContent =
        `${Math.round(daily.temperature_2m_min[0])}°`;


    document.getElementById(
        "wind-speed"
    )!.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;


    document.getElementById(
        "humidity"
    )!.textContent =
        `${Math.round(current.relative_humidity_2m)}%`;


    document.getElementById(
        "daylight-hours"
    )!.textContent =
        `${calculateDaylightHours(
            daily.sunrise[0],
            daily.sunset[0]
        )} hrs`;
}


// RENDER FIVE-DAY FORECAST 

export function renderForecast(
    weather: WeatherResponse
): void {

    const daily = weather.daily;

    const forecastGrid =
        document.getElementById(
            "forecast-grid"
        ) as HTMLElement;


    forecastGrid.innerHTML = "";


    for (
        let index = 0;
        index < daily.time.length;
        index++
    ) {

        const weatherData =
            getWeatherInfo(
                daily.weather_code[index]
            );


        const card =
            document.createElement("article");


        card.className =
            "forecast-card";


        card.innerHTML = `
            <span class="forecast-day">
                ${formatForecastDay(
                    daily.time[index],
                    index
                )}
            </span>

            <div class="forecast-icon">
                ${weatherData.icon}
            </div>

            <div class="forecast-temperature">
                <span class="forecast-max">
                    ${Math.round(
                        daily.temperature_2m_max[index]
                    )}°
                </span>

                <span class="forecast-min">
                    ${Math.round(
                        daily.temperature_2m_min[index]
                    )}°
                </span>
            </div>

            <span class="forecast-description">
                ${weatherData.description}
            </span>
        `;


        forecastGrid.appendChild(card);
    }
}


//  SHOW WEATHER CONTENT 

export function showWeatherContent(): void {

    document
        .getElementById("weather-content")!
        .classList.remove("hidden");


    document
        .getElementById("status-message")!
        .classList.add("hidden");
}


// SHOW STATUS MESSAGE

export function showStatus(
    title: string,
    message: string,
    type: string = ""
): void {

    const statusMessage =
        document.getElementById(
            "status-message"
        )!;


    const statusTitle =
        document.getElementById(
            "status-title"
        )!;


    const statusText =
        document.getElementById(
            "status-text"
        )!;


    statusTitle.textContent =
        title;


    statusText.textContent =
        message;


    statusMessage.className =
        "status-message";


    if (type) {
        statusMessage.classList.add(type);
    }


    statusMessage.classList.remove(
        "hidden"
    );


    document
        .getElementById("weather-content")!
        .classList.add("hidden");
}