
let tempChartInstance = null;

window.updateChartsUI = async (city, units) => {
    try {
        const forecastData = await weatherAPI.getForecast(city, units);

        // Extract the next 8 data points (3-hour intervals * 8 = 24 hours)
        const next24Hours = forecastData.list.slice(0, 8);

        // Map the data into arrays for Chart.js
        const labels = next24Hours.map(item => {
            const date = new Date(item.dt * 1000);
            let hours = date.getHours();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12;
            return `${hours} ${ampm}`;
        });

        const temps = next24Hours.map(item => Math.round(item.main.temp));

        const ctx = document.getElementById('tempChart').getContext('2d');

        // Destroy existing chart instance to prevent canvas rendering glitches
        if (tempChartInstance) {
            tempChartInstance.destroy();
        }

        // Initialize new Chart
        tempChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Temperature',
                    data: temps,
                    borderColor: '#4fd1c5',
                    backgroundColor: 'rgba(79, 209, 197, 0.2)',
                    borderWidth: 2,
                    tension: 0.4, // Creates smooth, curved lines instead of jagged edges
                    fill: true,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#4fd1c5',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        displayColors: false,
                        callbacks: {
                            label: (context) => `${context.parsed.y}°`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false, drawBorder: false },
                        ticks: { color: '#a0aec0' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)', drawBorder: false },
                        ticks: {
                            color: '#a0aec0',
                            callback: (value) => `${value}°`
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error("Error generating chart:", error);
    }
};