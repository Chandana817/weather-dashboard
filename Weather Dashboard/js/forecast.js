window.updateForecastUI = async (city, units) => {
    const forecastContainer = document.getElementById('forecast-container');

    try {
        const forecastData = await weatherAPI.getForecast(city, units);
        const dailyData = forecastData.list.filter(item => item.dt_txt.includes('12:00:00'));

        forecastContainer.innerHTML = '';

        dailyData.forEach(day => {
            const date = new Date(day.dt * 1000);
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const dayName = days[date.getDay()];
            
            const iconUrl = getIconUrl(day.weather[0].icon);
            const tempMax = Math.round(day.main.temp_max);
            const tempMin = Math.round(day.main.temp_min);
            const condition = day.weather[0].main;

            const forecastCard = document.createElement('div');
            forecastCard.className = 'forecast-item';
            
            forecastCard.innerHTML = `
                <p>${dayName}</p>
                <img src="${iconUrl}" alt="${condition}">
                <p class="forecast-condition" style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 5px;">${condition}</p>
                <div class="forecast-temps">
                    <span>${tempMax}°</span>
                    <span class="temp-min">${tempMin}°</span>
                </div>
            `;

            forecastContainer.appendChild(forecastCard);
        });

    } catch (error) {
        console.error("Error generating forecast:", error);
        forecastContainer.innerHTML = '<p class="error-message">Forecast data currently unavailable.</p>';
    }
};