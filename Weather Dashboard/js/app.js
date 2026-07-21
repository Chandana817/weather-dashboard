
// 1. DOM Element Cache
const DOM = {
    // Inputs & Controls
    searchBox: document.getElementById('city-search'),
    locationBtn: document.getElementById('location-btn'),
    unitToggle: document.getElementById('unit-toggle'),
    themeToggle: document.getElementById('theme-toggle'),
    errorMsg: document.getElementById('search-error'),
    loadingScreen: document.getElementById('loading-screen'),
    
    // Header & Date
    currentDate: document.getElementById('current-date'),
    currentTime: document.getElementById('current-time'),
    
    // Current Weather Card
    cityName: document.getElementById('city-name'),
    countryBadge: document.getElementById('country-badge'),
    weatherIcon: document.getElementById('weather-icon'),
    currentTemp: document.getElementById('current-temp'),
    feelsLike: document.getElementById('feels-like'),
    weatherCondition: document.getElementById('weather-condition'),
    
    // Highlights
    windSpeed: document.getElementById('wind-speed'),
    windDirection: document.getElementById('wind-direction'),
    humidity: document.getElementById('humidity'),
    humidityBar: document.getElementById('humidity-bar'),
    visibility: document.getElementById('visibility'),
    pressure: document.getElementById('pressure'),
    sunriseTime: document.getElementById('sunrise-time'),
    sunsetTime: document.getElementById('sunset-time')
};

// 2. Application State
const state = {
    city: 'Kurnool', // Default city
    units: 'metric', // 'metric' (Celsius) or 'imperial' (Fahrenheit)
    isMetric: true
};

// 3. Initialization
const initApp = () => {
    setupEventListeners();
    fetchAndUpdateWeather(state.city);
    startClock();
};

// 4. Core Logic: Fetch and Update
const fetchAndUpdateWeather = async (city) => {
    showLoading(true);
    hideError();

    try {
        const weatherData = await weatherAPI.getCurrentWeather(city, state.units);
        updateCurrentWeatherUI(weatherData);
        
        if (window.updateForecastUI) window.updateForecastUI(city, state.units);
        if (window.updateChartsUI) window.updateChartsUI(city, state.units);
        
        // NEW LINE: Save the successfully fetched city to Local Storage
        if (window.saveSearchHistory) window.saveSearchHistory(weatherData.name);
        
    } catch (error) {
        showError();
    } finally {
        showLoading(false);
    }
};

const fetchWeatherByLocation = async (lat, lon) => {
    showLoading(true);
    hideError();

    try {
        const weatherData = await weatherAPI.getWeatherByCoords(lat, lon, state.units);
        state.city = weatherData.name; // Update state with detected city
        DOM.searchBox.value = ''; // Clear search box
        updateCurrentWeatherUI(weatherData);
        
        if (window.updateForecastUI) window.updateForecastUI(state.city, state.units);
        if (window.updateChartsUI) window.updateChartsUI(state.city, state.units);
        
        // NEW LINE: Save the successfully fetched location to Local Storage
        if (window.saveSearchHistory) window.saveSearchHistory(weatherData.name);
        
    } catch (error) {
        showError();
    } finally {
        showLoading(false);
    }
};

// 5. UI Updaters
const updateCurrentWeatherUI = (data) => {
    // Top Card Updates
    DOM.cityName.textContent = data.name;
    DOM.countryBadge.textContent = data.sys.country;
    
    DOM.currentTemp.textContent = `${Math.round(data.main.temp)}°`;
    DOM.feelsLike.textContent = `${Math.round(data.main.feels_like)}°`;
    DOM.weatherCondition.textContent = data.weather[0].description;
    
    DOM.weatherIcon.src = getIconUrl(data.weather[0].icon);
    DOM.weatherIcon.classList.remove('hidden');

    // Highlights Updates
    const speed = state.isMetric ? convertWindSpeed(data.wind.speed) : data.wind.speed.toFixed(1);
    const speedUnit = state.isMetric ? 'km/h' : 'mph';
    DOM.windSpeed.innerHTML = `${speed} <span class="unit">${speedUnit}</span>`;
    DOM.windDirection.textContent = getWindDirection(data.wind.deg);
    
    DOM.humidity.innerHTML = `${data.main.humidity} <span class="unit">%</span>`;
    DOM.humidityBar.style.width = `${data.main.humidity}%`;
    
    const vis = (data.visibility / 1000).toFixed(1);
    const visUnit = state.isMetric ? 'km' : 'mi';
    DOM.visibility.innerHTML = `${vis} <span class="unit">${visUnit}</span>`;
    
    DOM.pressure.innerHTML = `${data.main.pressure} <span class="unit">hPa</span>`;
    
    DOM.sunriseTime.textContent = formatTime(data.sys.sunrise, data.timezone);
    DOM.sunsetTime.textContent = formatTime(data.sys.sunset, data.timezone);
};

// 6. Event Listeners
const setupEventListeners = () => {
    // Live Search with Debounce (Wait 800ms after user stops typing)
    DOM.searchBox.addEventListener('input', debounce((e) => {
        const query = e.target.value.trim();
        if (query.length > 2) {
            state.city = query;
            fetchAndUpdateWeather(state.city);
        }
    }, 800));

    // Geolocation API (Current Location Feature)
    DOM.locationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            showLoading(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchWeatherByLocation(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    console.error("Geolocation denied or failed.", error);
                    showLoading(false);
                    alert("Unable to retrieve your location. Please check browser permissions.");
                }
            );
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    });

    // Theme Toggle (Dark/Light Mode)
    DOM.themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const icon = DOM.themeToggle.querySelector('i');
        if (document.body.classList.contains('light-theme')) {
            icon.classList.replace('fa-moon', 'fa-sun');
        } else {
            icon.classList.replace('fa-sun', 'fa-moon');
        }
    });

    // Unit Toggle (°C / °F)
    DOM.unitToggle.addEventListener('change', (e) => {
        state.isMetric = !e.target.checked;
        state.units = state.isMetric ? 'metric' : 'imperial';
        fetchAndUpdateWeather(state.city);
    });
};

// 7. Helper Functions
const showLoading = (isLoading) => {
    if (isLoading) {
        DOM.loadingScreen.classList.remove('hidden');
    } else {
        DOM.loadingScreen.classList.add('hidden');
    }
};

const showError = () => {
    DOM.errorMsg.classList.remove('hidden');
    setTimeout(() => DOM.errorMsg.classList.add('hidden'), 3000);
};

const hideError = () => {
    DOM.errorMsg.classList.add('hidden');
};

const startClock = () => {
    const updateTime = () => {
        const now = new Date();
        const options = { weekday: 'long', day: 'numeric', month: 'short' };
        DOM.currentDate.textContent = now.toLocaleDateString('en-US', options);
        DOM.currentTime.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };
    updateTime();
    setInterval(updateTime, 60000); // Update every minute
};

// Boot up the application
document.addEventListener('DOMContentLoaded', initApp);