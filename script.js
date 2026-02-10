// Wait for the DOM to be fully loaded before executing any script
document.addEventListener('DOMContentLoaded', () => {

    // --- Logic for the Weather App (Home Page) ---
    const cityInput = document.getElementById('cityInput');
    if (cityInput) {
        const API_KEY = '7e2ec803dc717df12529b38fb15307f7';
        const errorMsg = document.getElementById('errorMsg');

        // Icons taken from Font Awesome
        const iconMap = {
            '01d': 'fas fa-sun',
            '01n': 'fas fa-moon',
            '02d': 'fas fa-cloud-sun',
            '02n': 'fas fa-cloud-moon',
            '03d': 'fas fa-cloud',
            '03n': 'fas fa-cloud',
            '04d': 'fas fa-cloud-meatball',
            '04n': 'fas fa-cloud-meatball',
            '09d': 'fas fa-cloud-rain',
            '09n': 'fas fa-cloud-rain',
            '10d': 'fas fa-cloud-sun-rain',
            '10n': 'fas fa-cloud-moon-rain',
            '11d': 'fas fa-bolt',
            '11n': 'fas fa-bolt',
            '13d': 'fas fa-snowflake',
            '13n': 'fas fa-snowflake',
            '50d': 'fas fa-smog',
            '50n': 'fas fa-smog'
        };

        // Background images for weather conditions
        const backgroundMap = {
            'Clear': 'weatherConditionImages/sunny.webp',
            'Clouds': 'weatherConditionImages/cloudy.webp',
            'Rain': 'weatherConditionImages/rainy.webp',
            'Snow': 'weatherConditionImages/snowy.webp',
            'Thunderstorm': 'weatherConditionImages/thunderstrom.webp',
            'Drizzle': 'weatherConditionImages/drizzle.webp',
            'Mist': 'weatherConditionImages/mist.webp'
        };

        // Event listener for city input
        cityInput.addEventListener('keypress', async (e) => {
            if (e.key === 'Enter') {
                const city = cityInput.value;
                if (city) {
                    try {
                        const currentWeather = await getWeather(city);
                        const forecast = await getForecast(city);
                        updateUI(currentWeather, forecast);
                        if (errorMsg) errorMsg.style.display = 'none';
                    } catch (error) {
                        if (errorMsg) errorMsg.style.display = 'block';
                    }
                }
            }
        });

        // Fetch current weather data
        async function getWeather(city) {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
            );
            if (!response.ok) throw new Error('City not found');
            return response.json();
        }

        // Fetch 5-day forecast data
        async function getForecast(city) {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
            );
            if (!response.ok) throw new Error('Forecast not available');
            return response.json();
        }

        // Update the UI with current weather and 7-day forecast
        function updateUI(current, forecast) {
            document.getElementById('location').textContent = `${current.name}, ${current.sys.country}`;
            document.getElementById('temp').textContent = `${Math.round(current.main.temp)}°C`;
            document.getElementById('desc').textContent = current.weather[0].description;
            document.getElementById('humidity').textContent = `${current.main.humidity}%`;
            document.getElementById('wind').textContent = `${Math.round(current.wind.speed * 3.6)} km/h`;
            document.getElementById('feelsLike').textContent = `${Math.round(current.main.feels_like)}°C`;
            document.getElementById('visibility').textContent = `${current.visibility / 1000} km`;

            const icon = current.weather[0].icon;
            const weatherIcon = document.getElementById('weatherIcon');
            weatherIcon.className = `weather-icon ${iconMap[icon]}`;

            const mainWeather = current.weather[0].main;
            document.body.style.backgroundImage = `url(${backgroundMap[mainWeather] || backgroundMap['Clear']})`;

            updateSevenDayForecast(forecast);
        }

        // Function to display the 7-day forecast
        function updateSevenDayForecast(forecast) {
            const forecastElement = document.getElementById('forecast');
            forecastElement.innerHTML = '';

            const dailyForecast = {};
            forecast.list.forEach((item) => {
                const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'long' });
                if (!dailyForecast[date]) {
                    dailyForecast[date] = {
                        temp: item.main.temp,
                        icon: item.weather[0].icon,
                        description: item.weather[0].description,
                    };
                }
            });
            
            const daysOfWeek = Object.keys(dailyForecast);
            for (let i = 0; i < 7; i++) {
                const day = daysOfWeek[i];
                if (!day) break;

                const forecastCard = document.createElement('div');
                forecastCard.className = 'forecast-card';
                forecastCard.innerHTML = `
                    <div>${day}</div>
                    <i class="${iconMap[dailyForecast[day].icon]}"></i>
                    <div>${Math.round(dailyForecast[day].temp)}°C</div>
                    <div>${dailyForecast[day].description}</div>
                `;
                forecastElement.appendChild(forecastCard);
            }
        }

        // Initial load with default city
        (async () => {
            try {
                const currentWeather = await getWeather('Karachi');
                const forecast = await getForecast('Karachi');
                updateUI(currentWeather, forecast);
            } catch (error) {
                if (errorMsg) {
                    errorMsg.style.display = 'block';
                }
            }
        })();
    }
});
