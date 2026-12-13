# SkyCast: Weather Dashboard

A responsive weather dashboard built with **TypeScript**. Search any city to see the current conditions and a five-day forecast, powered by the free [Open-Meteo](https://open-meteo.com/) API (no API key needed).

**[Live demo](https://yasmin3802.github.io/shiera-m3w2/)**

## Screenshots

<table>
  <tr>
    <td align="center"><b>Desktop</b></td>
    <td align="center"><b>Mobile</b></td>
    <td align="center"><b>City not found</b></td>
  </tr>
  <tr>
    <td valign="top"><img src="screenshots/desktop.png" alt="SkyCast on desktop" width="380"></td>
    <td valign="top"><img src="screenshots/mobile.png" alt="SkyCast on mobile" width="150"></td>
    <td valign="top"><img src="screenshots/not-found.png" alt="Error message for an unknown city" width="320"></td>
  </tr>
</table>

## Features

- Search for any city in the world
- Current conditions: temperature, "feels like", today's high and low, wind speed, humidity and daylight hours
- Five-day forecast with an icon and description for each day
- Loading, empty-input, city-not-found and error states
- Loads Addis Ababa by default
- Responsive layout for desktop, tablet and mobile

## Built with

- **TypeScript** in `strict` mode (typed API responses, no `any`)
- Semantic **HTML** and plain **CSS** (glassmorphism design, responsive breakpoints)
- **Open-Meteo** Geocoding and Forecast APIs
- ES modules, compiled with `tsc`

## How it works

1. `searchCity()` turns a city name into coordinates using the Geocoding API.
2. `getWeather()` sends those coordinates to the Forecast API and returns typed current and daily data.
3. `render.ts` maps weather codes to icons and descriptions and updates the page.
4. `app.ts` connects the search form to the data, shows loading and error states, and ignores outdated searches.

## Project structure

```
shiera-m3w2/
├── index.html
├── style.css
├── tsconfig.json
├── package.json
├── images/            # background image
├── screenshots/       # README images
├── js/                # TypeScript source
│   ├── api.ts         # API calls and types
│   ├── render.ts      # DOM updates
│   └── app.ts         # app logic
└── dist/js/           # compiled JavaScript used by the page
```

## Run it locally

```bash
git clone https://github.com/yasmin3802/shiera-m3w2.git
cd shiera-m3w2
npm install
npm run build
```

The page loads JavaScript modules, so open it through a local server, for example the VS Code **Live Server** extension. Opening `index.html` by double-clicking will not work.

## What I learned

- Typing API responses with interfaces and handling `unknown` errors safely
- Chaining two `async`/`await` API calls and handling failures at each step
- Splitting a TypeScript app into API, rendering and logic modules
- Compiling TypeScript to ES modules and loading them in the browser

## Author

**[Yasmin Sherefa](https://github.com/yasmin3802)**
