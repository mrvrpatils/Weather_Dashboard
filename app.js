/* =========================================
   STATE & CONSTANTS
   ========================================= */
const state = {
    units: 'celsius', // 'celsius' or 'fahrenheit'
    currentLat: 28.6139, // Default to New Delhi, India
    currentLon: 77.2090,
    currentCity: 'New Delhi',
    currentCountry: 'IN'
};

const WEATHER_CODES = {
    // OpenWeatherMap icon codes map to their respective icons
    '01d': { label: 'Clear sky', icon: 'sun', image: 'https://openweathermap.org/img/wn/01d@2x.png' },
    '01n': { label: 'Clear sky', icon: 'moon', image: 'https://openweathermap.org/img/wn/01n@2x.png' },
    '02d': { label: 'Few clouds', icon: 'cloud-sun', image: 'https://openweathermap.org/img/wn/02d@2x.png' },
    '02n': { label: 'Few clouds', icon: 'cloud-moon', image: 'https://openweathermap.org/img/wn/02n@2x.png' },
    '03d': { label: 'Scattered clouds', icon: 'cloud', image: 'https://openweathermap.org/img/wn/03d@2x.png' },
    '03n': { label: 'Scattered clouds', icon: 'cloud', image: 'https://openweathermap.org/img/wn/03n@2x.png' },
    '04d': { label: 'Broken clouds', icon: 'clouds', image: 'https://openweathermap.org/img/wn/04d@2x.png' },
    '04n': { label: 'Broken clouds', icon: 'clouds', image: 'https://openweathermap.org/img/wn/04n@2x.png' },
    '09d': { label: 'Shower rain', icon: 'cloud-rain', image: 'https://openweathermap.org/img/wn/09d@2x.png' },
    '09n': { label: 'Shower rain', icon: 'cloud-rain', image: 'https://openweathermap.org/img/wn/09n@2x.png' },
    '10d': { label: 'Rain', icon: 'cloud-rain', image: 'https://openweathermap.org/img/wn/10d@2x.png' },
    '10n': { label: 'Rain', icon: 'cloud-rain', image: 'https://openweathermap.org/img/wn/10n@2x.png' },
    '11d': { label: 'Thunderstorm', icon: 'cloud-lightning', image: 'https://openweathermap.org/img/wn/11d@2x.png' },
    '11n': { label: 'Thunderstorm', icon: 'cloud-lightning', image: 'https://openweathermap.org/img/wn/11n@2x.png' },
    '13d': { label: 'Snow', icon: 'snowflake', image: 'https://openweathermap.org/img/wn/13d@2x.png' },
    '13n': { label: 'Snow', icon: 'snowflake', image: 'https://openweathermap.org/img/wn/13n@2x.png' },
    '50d': { label: 'Mist/Fog', icon: 'cloud-fog', image: 'https://openweathermap.org/img/wn/50d@2x.png' },
    '50n': { label: 'Mist/Fog', icon: 'cloud-fog', image: 'https://openweathermap.org/img/wn/50n@2x.png' }
};

const OPENWEATHER_API_KEY = '1e0c3e5e887678527edbde412155b065';

/* =========================================
   DOM ELEMENTS
   ========================================= */
const elements = {
    // Search
    citySearch: document.getElementById('city-search'),
    locationBtn: document.getElementById('location-btn'),
    suggestionsBox: document.getElementById('search-suggestions'),
    
    // Sidebar (Current Data)
    currentIcon: document.getElementById('current-icon'),
    loadingSpinner: document.getElementById('loading-spinner'),
    currentTemp: document.getElementById('current-temp'),
    currentCondition: document.getElementById('current-condition'),
    currentLocation: document.getElementById('current-location'),
    currentDate: document.getElementById('current-date'),
    
    // Header
    greeting: document.getElementById('greeting'),
    celsiusBtn: document.getElementById('celsius-btn'),
    fahrenheitBtn: document.getElementById('fahrenheit-btn'),
    
    // Highlights
    aqiValue: document.getElementById('current-aqi'),
    aqiStatus: document.getElementById('aqi-status'),
    sunriseTime: document.getElementById('sunrise-time'),
    sunsetTime: document.getElementById('sunset-time'),
    humidityValue: document.getElementById('current-humidity'),
    humidityStatus: document.getElementById('humidity-status'),
    windValue: document.getElementById('current-wind'),
    windUnit: document.getElementById('wind-unit'),
    windDirIcon: document.getElementById('wind-dir-icon'),
    visibilityValue: document.getElementById('current-visibility'),
    visibilityStatus: document.getElementById('visibility-status'),
    feelsLikeValue: document.getElementById('current-feels-like'),
    
    // Forecast
    forecastContainer: document.getElementById('forecast-container'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
};

/* =========================================
   INITIALIZATION
   ========================================= */
document.addEventListener('DOMContentLoaded', init);

function init() {
    setupEventListeners();
    updateGreeting();
    fetchWeatherData(state.currentLat, state.currentLon, state.currentCity, state.currentCountry);
}

function setupEventListeners() {
    // Unit Toggle
    elements.celsiusBtn.addEventListener('click', () => setUnit('celsius'));
    elements.fahrenheitBtn.addEventListener('click', () => setUnit('fahrenheit'));
    
    // Search
    let debounceTimer;
    elements.citySearch.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim();
        if (query.length > 2) {
            debounceTimer = setTimeout(() => fetchCitySuggestions(query), 500);
        } else {
            elements.suggestionsBox.classList.add('hidden');
        }
    });

    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!elements.citySearch.contains(e.target) && !elements.suggestionsBox.contains(e.target)) {
            elements.suggestionsBox.classList.add('hidden');
        }
    });

    // Current Location
    elements.locationBtn.addEventListener('click', getCurrentLocation);
}

function updateGreeting() {
    const hour = new Date().getHours();
    let text = 'Good Evening';
    if (hour < 12) text = 'Good Morning';
    else if (hour < 18) text = 'Good Afternoon';
    elements.greeting.textContent = text;
}

/* =========================================
   API CALLS (OPENWEATHERMAP)
   ========================================= */
async function fetchWeatherData(lat, lon, cityName, countryCode) {
    showLoading();
    
    try {
        const units = state.units === 'fahrenheit' ? 'imperial' : 'metric';
        
        // 1. Current Weather
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${OPENWEATHER_API_KEY}`;
        
        // 2. 5 Day / 3 Hour Forecast (OpenWeatherMap free tier doesn't have 7-day daily forecast without OneCall subscripton, so we parse the 5-day forecast)
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${OPENWEATHER_API_KEY}`;
        
        // 3. Air Pollution
        const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}`;

        const [currentRes, forecastRes, aqiRes] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl),
            fetch(aqiUrl)
        ]);

        if (!currentRes.ok || !forecastRes.ok) throw new Error('Failed to fetch weather data');
        
        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();
        
        // AQI might fail if not available, handle gracefully
        let aqiData = null;
        if (aqiRes.ok) {
            aqiData = await aqiRes.json();
        }

        updateUI(currentData, forecastData, aqiData, currentData.name, currentData.sys.country);
        
        // Update state
        state.currentLat = lat;
        state.currentLon = lon;
        state.currentCity = currentData.name;
        state.currentCountry = currentData.sys.country;

    } catch (error) {
        console.error("Error fetching data:", error);
        showToast("Error fetching weather data. Please try again.");
    } finally {
        hideLoading();
    }
}

async function fetchCitySuggestions(query) {
    try {
        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${OPENWEATHER_API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Geocoding failed');
        
        const data = await response.json();
        
        elements.suggestionsBox.innerHTML = '';
        
        if (data && data.length > 0) {
            data.forEach(city => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.innerHTML = `
                    <span class="suggestion-name">${city.name}${city.state ? ', ' + city.state : ''}</span>
                    <span class="suggestion-country">${city.country}</span>
                `;
                div.addEventListener('click', () => {
                    elements.citySearch.value = city.name;
                    elements.suggestionsBox.classList.add('hidden');
                    fetchWeatherData(city.lat, city.lon, city.name, city.country);
                });
                elements.suggestionsBox.appendChild(div);
            });
            elements.suggestionsBox.classList.remove('hidden');
        } else {
            elements.suggestionsBox.classList.add('hidden');
        }
    } catch (error) {
        console.error("Geocoding error:", error);
    }
}

function getCurrentLocation() {
    if ("geolocation" in navigator) {
        elements.locationBtn.classList.add('spinning'); // Add CSS for this if desired
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                try {
                    // Reverse geocode to get city name
                    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
                    const res = await fetch(url);
                    const data = await res.json();
                    const city = data.address.city || data.address.town || data.address.village || 'Local Region';
                    const country = data.address.country_code ? data.address.country_code.toUpperCase() : '';
                    
                    fetchWeatherData(lat, lon, city, country);
                } catch (e) {
                    // Fallback if reverse geocoding fails
                    fetchWeatherData(lat, lon, "Local Weather", "--");
                }
            },
            (error) => {
                showToast("Location access denied or unavailable.");
            }
        );
    } else {
        showToast("Geolocation is not supported by your browser.");
    }
}

/* =========================================
   UI UPDATERS
   ========================================= */
/* =========================================
   UI UPDATERS
   ========================================= */
function updateUI(current, forecast, aqi, city, country) {
    // 1. Sidebar (Current Data)
    const iconCode = current.weather[0].icon;
    const weatherInfo = WEATHER_CODES[iconCode] || { label: current.weather[0].main, icon: 'cloud', image: `https://openweathermap.org/img/wn/${iconCode}@2x.png` };
    
    elements.currentCondition.textContent = current.weather[0].description.charAt(0).toUpperCase() + current.weather[0].description.slice(1);
    elements.currentIcon.src = weatherInfo.image;
    
    elements.currentTemp.textContent = `${Math.round(current.main.temp)}°`;
    elements.currentLocation.textContent = `${city}${country ? ', ' + country : ''}`;
    
    // Date formatting
    const dateOpts = { weekday: 'long', day: 'numeric', month: 'short' };
    elements.currentDate.textContent = new Date().toLocaleDateString('en-US', dateOpts);

    // 2. Highlights
    // AQI
    if (aqi && aqi.list && aqi.list.length > 0) {
        // OpenWeatherMap AQI is 1-5 (1 = Good, 5 = Very Poor)
        const aqiVal = aqi.list[0].main.aqi;
        elements.aqiValue.textContent = aqiVal;
        
        let status = 'Good'; let color = '#5eead4'; let bg = 'rgba(20, 184, 166, 0.2)';
        if (aqiVal === 2) { status = 'Fair'; color = '#5eead4'; bg = 'rgba(20, 184, 166, 0.2)'; }
        if (aqiVal === 3) { status = 'Moderate'; color = '#fde047'; bg = 'rgba(253, 224, 71, 0.2)'; }
        if (aqiVal === 4) { status = 'Poor'; color = '#fb923c'; bg = 'rgba(251, 146, 60, 0.2)'; }
        if (aqiVal === 5) { status = 'Very Poor'; color = '#ef4444'; bg = 'rgba(239, 68, 68, 0.2)'; }
        
        elements.aqiStatus.textContent = status;
        elements.aqiStatus.style.color = color;
        elements.aqiStatus.style.background = bg;
    } else {
        elements.aqiValue.textContent = '--';
        elements.aqiStatus.textContent = 'N/A';
    }

    // Sunrise/Sunset (Unix timestamp to JS Date)
    elements.sunriseTime.textContent = formatTime(current.sys.sunrise * 1000);
    elements.sunsetTime.textContent = formatTime(current.sys.sunset * 1000);

    // Humidity
    const hum = current.main.humidity;
    elements.humidityValue.textContent = hum;
    let humStatus = 'Normal';
    if (hum < 30) humStatus = 'Dry';
    if (hum > 60) humStatus = 'Humid';
    elements.humidityStatus.textContent = humStatus;

    // Wind
    elements.windValue.textContent = current.wind.speed;
    elements.windUnit.textContent = state.units === 'celsius' ? 'm/s' : 'mph'; // OpenWeatherMap returns m/s for metric
    elements.windDirIcon.style.transform = `rotate(${current.wind.deg}deg)`;

    // Visibility
    const visibilityKm = (current.visibility / 1000).toFixed(1);
    elements.visibilityValue.textContent = visibilityKm;
    elements.visibilityStatus.closest('.highlight-card').querySelector('.card-header span').textContent = 'Visibility';
    elements.visibilityValue.nextElementSibling.textContent = 'km';
    let visStatus = 'Average';
    if (visibilityKm > 9) visStatus = 'Good';
    if (visibilityKm < 4) visStatus = 'Poor';
    elements.visibilityStatus.textContent = visStatus;

    // Feels Like
    elements.feelsLikeValue.textContent = Math.round(current.main.feels_like);

    // 3. Forecast
    elements.forecastContainer.innerHTML = '';
    
    if (forecast && forecast.list) {
        // Parse the 3-hour forecast data to get daily highs and lows
        const dailyForecasts = {};
        
        forecast.list.forEach(item => {
            const dateStr = item.dt_txt.split(' ')[0]; // Extract YYYY-MM-DD
            if (!dailyForecasts[dateStr]) {
                dailyForecasts[dateStr] = {
                    minTemp: item.main.temp_min,
                    maxTemp: item.main.temp_max,
                    icon: item.weather[0].icon,
                    description: item.weather[0].main,
                    date: new Date(item.dt * 1000)
                };
            } else {
                if (item.main.temp_min < dailyForecasts[dateStr].minTemp) {
                    dailyForecasts[dateStr].minTemp = item.main.temp_min;
                }
                if (item.main.temp_max > dailyForecasts[dateStr].maxTemp) {
                    dailyForecasts[dateStr].maxTemp = item.main.temp_max;
                }
                // Try to grab a daytime icon if we don't have one already
                if (item.weather[0].icon.includes('d') && !dailyForecasts[dateStr].icon.includes('d')) {
                    dailyForecasts[dateStr].icon = item.weather[0].icon;
                    dailyForecasts[dateStr].description = item.weather[0].main;
                }
            }
        });

        // Get the dates natively and sort them
        const sortedDates = Object.keys(dailyForecasts).sort();
        
        // Remove today if it's in there, and only show next 5 days
        const todayStr = new Date().toISOString().split('T')[0];
        let displayCount = 0;
        
        // Update the header to say 5-Day Forecast since that's what we have
        const forecastHeader = document.querySelector('.forecast-section .section-title');
        if (forecastHeader) {
            forecastHeader.textContent = '5-Day Forecast';
        }

        sortedDates.forEach(dateStr => {
            if (dateStr === todayStr) return; // Skip today
            if (displayCount >= 5) return; // Only 5 days available in free tier
            
            const dayData = dailyForecasts[dateStr];
            const dateObj = dayData.date;
            
            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
            const minDateStr = `${dateObj.getDate()} ${dateObj.toLocaleString('default', { month: 'short' })}`;
            
            const info = WEATHER_CODES[dayData.icon] || { image: `https://openweathermap.org/img/wn/${dayData.icon}@2x.png`, label: dayData.description };

            const card = document.createElement('div');
            card.className = 'forecast-item glass-panel';
            card.innerHTML = `
                <span class="f-day">${dayName}</span>
                <span class="suggestion-country" style="font-size:0.75rem; color:var(--text-tertiary)">${minDateStr}</span>
                <img class="f-icon" src="${info.image}" alt="${info.label}">
                <div class="f-temps">
                    <span class="f-max">${Math.round(dayData.maxTemp)}°</span>
                    <span class="f-min">${Math.round(dayData.minTemp)}°</span>
                </div>
            `;
            elements.forecastContainer.appendChild(card);
            displayCount++;
        });
    }
}

/* =========================================
   HELPERS
   ========================================= */
function setUnit(unit) {
    if (state.units === unit) return;
    state.units = unit;
    
    // Update active class
    if (unit === 'celsius') {
        elements.celsiusBtn.classList.add('active');
        elements.fahrenheitBtn.classList.remove('active');
    } else {
        elements.fahrenheitBtn.classList.add('active');
        elements.celsiusBtn.classList.remove('active');
    }
    
    // Refetch data with new units
    fetchWeatherData(state.currentLat, state.currentLon, state.currentCity, state.currentCountry);
}

function formatTime(timestampMillis) {
    if (!timestampMillis) return '--:--';
    const date = new Date(timestampMillis);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function showLoading() {
    elements.currentIcon.classList.add('hidden');
    elements.loadingSpinner.classList.remove('hidden');
    elements.currentTemp.style.opacity = '0.5';
    elements.forecastContainer.style.opacity = '0.5';
}

function hideLoading() {
    elements.loadingSpinner.classList.add('hidden');
    elements.currentIcon.classList.remove('hidden');
    elements.currentTemp.style.opacity = '1';
    elements.forecastContainer.style.opacity = '1';
}

function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.remove('hidden');
    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 4000);
}
