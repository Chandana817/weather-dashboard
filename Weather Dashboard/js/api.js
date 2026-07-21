
const BASE_URL = "https://api.openweathermap.org/data/2.5";

/**
 * Core fetch function to handle all API requests with robust error handling
 * @param {string} endpoint - The API endpoint (e.g., 'weather' or 'forecast')
 * @param {string} queryString - The specific query parameters (e.g., 'q=London' or 'lat=51&lon=-0.1')
 * @param {string} units - Temperature units ('metric' for Celsius, 'imperial' for Fahrenheit)
 * @returns {Promise<Object>} - Parsed JSON data from the API
 */
const fetchFromAPI = async (endpoint, queryString, units = 'metric') => {
    try {
        const response = await fetch(`${BASE_URL}/${endpoint}?${queryString}&units=${units}&appid=${API_KEY}`);
        
        // Handle HTTP errors (e.g., 404 City Not Found, 401 Invalid API Key)
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("CITY_NOT_FOUND");
            } else if (response.status === 401) {
                throw new Error("INVALID_API_KEY");
            } else {
                throw new Error("NETWORK_ERROR");
            }
        }
        
        return await response.json();
    } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error.message);
        throw error; // Re-throw to be handled by the UI layer (app.js)
    }
};

/**
 * API Service Object containing all our required network calls
 */
const weatherAPI = {
    // 1. Fetch current weather by city name
    getCurrentWeather: async (city, units) => {
        return await fetchFromAPI('weather', `q=${city}`, units);
    },

    // 2. Fetch 5-day / 3-hour forecast by city name
    getForecast: async (city, units) => {
        return await fetchFromAPI('forecast', `q=${city}`, units);
    },

    // 3. Fetch current weather by geographic coordinates (Geolocation Feature)
    getWeatherByCoords: async (lat, lon, units) => {
        return await fetchFromAPI('weather', `lat=${lat}&lon=${lon}`, units);
    },

    // 4. Fetch forecast by geographic coordinates
    getForecastByCoords: async (lat, lon, units) => {
        return await fetchFromAPI('forecast', `lat=${lat}&lon=${lon}`, units);
    }
};