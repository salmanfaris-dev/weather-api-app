const getId = (selector) => document.getElementById(selector);

const searchInput = getId("searchInput");
const searchButton = getId("searchBtn");

const citySuggestion = getId("citySuggestion");

const weatherSection = getId("weatherSection");
const cardContainer = getId("cardContainer");

const titleCity = getId("titleCity");
const temperature = getId("temperature");
const condition = getId("condition");
const humidity = getId("humidity");
const wind = getId("wind");

async function getWeather(latitude, longitude, cityName) {
  try {
    // Cari koordinat kota
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`,
    );
    if (!response.ok) {
      throw new Error("Failed to fetch location data");
    }

    const data = await response.json();
    const currentWeather = data.current;

    // Data untuk weather conditions
    const weatherConditions = {
      0: {
        text: "Clear sky",
        icon: "☀️",
      },

      1: {
        text: "Mainly clear",
        icon: "🌤️",
      },

      2: {
        text: "Partly cloudy",
        icon: "⛅",
      },

      3: {
        text: "Overcast",
        icon: "☁️",
      },

      45: {
        text: "Fog",
        icon: "🌫️",
      },

      48: {
        text: "Depositing rime fog",
        icon: "🌫️",
      },

      51: {
        text: "Light drizzle",
        icon: "🌦️",
      },

      53: {
        text: "Moderate drizzle",
        icon: "🌦️",
      },

      55: {
        text: "Dense drizzle",
        icon: "🌧️",
      },

      61: {
        text: "Slight rain",
        icon: "🌦️",
      },

      63: {
        text: "Moderate rain",
        icon: "🌧️",
      },

      65: {
        text: "Heavy rain",
        icon: "🌧️",
      },

      71: {
        text: "Slight snowfall",
        icon: "🌨️",
      },

      73: {
        text: "Moderate snowfall",
        icon: "🌨️",
      },

      75: {
        text: "Heavy snowfall",
        icon: "❄️",
      },

      80: {
        text: "Slight rain showers",
        icon: "🌦️",
      },

      81: {
        text: "Moderate rain showers",
        icon: "🌧️",
      },

      82: {
        text: "Violent rain showers",
        icon: "⛈️",
      },

      95: {
        text: "Thunderstorm",
        icon: "⛈️",
      },

      96: {
        text: "Thunderstorm with slight hail",
        icon: "⛈️",
      },

      99: {
        text: "Thunderstorm with heavy hail",
        icon: "⛈️",
      },
    };

    const conditionData = weatherConditions[currentWeather.weather_code];

    // Masukkan data ke card yang sudah ada
    titleCity.textContent = cityName;
    temperature.textContent = `${currentWeather.temperature_2m}°C`;
    humidity.textContent = `💧 ${currentWeather.relative_humidity_2m}%`;
    wind.textContent = `💨 ${currentWeather.wind_speed_10m} km/h`;

    // Sementara
    condition.textContent = `${conditionData.icon} ${conditionData.text}`;

    // Tampilkan card
    weatherSection.hidden = false;
    cardContainer.hidden = false;
  } catch (error) {
    console.error(error);
  }
}

async function searchCity(city) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&language=en&format=json`,
  );

  if (!response.ok) {
    throw new Error("Failed to search city");
  }

  const data = await response.json();
  return data.results || [];
}

function renderCitySuggestions(cities) {
  citySuggestion.innerHTML = "";

  cities.forEach((city) => {
    const li = document.createElement("li");
    li.classList.add("list-city");

    li.type = "button";
    li.textContent = `${city.name}, ${city.country}`;

    li.addEventListener("click", () => {
      getWeather(city.latitude, city.longitude, city.name);

      searchInput.value = "";
      citySuggestion.innerHTML = "";
    });

    citySuggestion.appendChild(li);
  });
}

searchInput.addEventListener("input", async () => {
  const city = searchInput.value.trim();

  if (city.length < 2) {
    citySuggestion.innerHTML = "";
    return;
  }

  try {
    const cities = await searchCity(city);

    renderCitySuggestions(cities);
  } catch (error) {
    console.error(error);
  }
});

searchButton.addEventListener("click", async () => {
  const city = searchInput.value.trim();

  if (!city) {
    return;
  }

  try {
    const cities = await searchCity(city);

    if (cities.length === 0) {
      return;
    }

    const selectedCity = cities[0];

    getWeather(
      selectedCity.latitude,
      selectedCity.longitude,
      selectedCity.name,
    );

    searchInput.innerHTML = "";
    citySuggestion.innerHTML = "";
  } catch (error) {
    console.error(error);
  }
});
