// Weather App JavaScript

// Your API key from OpenWeatherMap
const API_KEY = 'fdfe40bb5375ea952aee98701198bcf8'; // Replace with your actual API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const locationBtn = document.getElementById('location-btn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const currentWeather = document.getElementById('current-weather');
const forecastSection = document.getElementById('forecast-section');

// Weather data elements
const cityName = document.getElementById('city-name');
const weatherDate = document.getElementById('weather-date');
const temperature = document.getElementById('temperature');
const weatherImg = document.getElementById('weather-img');
const weatherDescription = document.getElementById('weather-description');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const pressure = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecast-container');

// Temperature toggle buttons
const celsiusBtn = document.getElementById('celsius-btn');
const fahrenheitBtn = document.getElementById('fahrenheit-btn');

// Current temperature data (for unit conversion)
let currentTempData = null;
let isCelsius = true;

// Event Listeners
searchForm.addEventListener('submit', handleSearch);
locationBtn.addEventListener('click', getCurrentLocation);
celsiusBtn.addEventListener('click', () => toggleTemperatureUnit('celsius'));
fahrenheitBtn.addEventListener('click', () => toggleTemperatureUnit('fahrenheit'));

// Handle search form submission
function handleSearch(e) {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        getWeatherByCity(city);
    }
}

// Get current location
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                getWeatherByCoords(lat, lon);
            },
            (error) => {
                hideLoading();
                showError('Unable to get your location. Please search for a city.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

// Get weather by city name
async function getWeatherByCity(city) {
    showLoading();
    try {
        // Get current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        
        if (!currentResponse.ok) {
            throw new Error('City not found');
        }
        
        const currentData = await currentResponse.json();
        
        // Get 5-day forecast
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );
        
        const forecastData = await forecastResponse.json();
        
        // Display the weather data
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        
        hideLoading();
        
    } catch (error) {
        hideLoading();
        showError('City not found. Please check the spelling and try again.');
    }
}

// Get weather by coordinates
async function getWeatherByCoords(lat, lon) {
    try {
        // Get current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        
        const currentData = await currentResponse.json();
        
        // Get 5-day forecast
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        
        const forecastData = await forecastResponse.json();
        
        // Display the weather data
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        
        hideLoading();
        
    } catch (error) {
        hideLoading();
        showError('Unable to get weather data for your location.');
    }
}

// Display current weather
function displayCurrentWeather(data) {
    // Store temperature data for unit conversion
    currentTempData = {
        temp: data.main.temp,
        feelsLike: data.main.feels_like
    };
    
    // Update city name and date
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    weatherDate.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Update temperature
    temperature.textContent = `${Math.round(data.main.temp)}°`;
    
    // Update weather icon and description
    const iconCode = data.weather[0].icon;
    weatherImg.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherImg.alt = data.weather[0].description;
    weatherDescription.textContent = data.weather[0].description;
    
    // Update weather details
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    pressure.textContent = `${data.main.pressure} hPa`;
    
    // Show current weather section
    currentWeather.classList.remove('hidden');
    
    // Change background based on weather
    changeBackgroundByWeather(data.weather[0].main);
}

// Display 5-day forecast
function displayForecast(data) {
    forecastContainer.innerHTML = '';
    
    // Get one forecast per day (every 8th item = 24 hours later)
    const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    
    dailyForecasts.forEach(forecast => {
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';
        
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const iconCode = forecast.weather[0].icon;
        const high = Math.round(forecast.main.temp_max);
        const low = Math.round(forecast.main.temp_min);
        
        forecastCard.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-icon">
                <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="${forecast.weather[0].description}">
            </div>
            <div class="forecast-temps">
                <span class="forecast-high">${high}°</span>
                <span class="forecast-low">${low}°</span>
            </div>
        `;
        
        forecastContainer.appendChild(forecastCard);
    });
    
    // Show forecast section
    forecastSection.classList.remove('hidden');
}

// Change background based on weather condition
function changeBackgroundByWeather(weatherMain) {
    const body = document.body;
    
    // Remove existing weather classes
    body.className = body.className.replace(/weather-\w+/g, '');
    
    switch(weatherMain.toLowerCase()) {
        case 'clear':
            body.style.background = 'linear-gradient(135deg, #87CEEB 0%, #FFA500 100%)';
            break;
        case 'clouds':
            body.style.background = 'linear-gradient(135deg, #757F9A 0%, #D7DDE8 100%)';
            break;
        case 'rain':
            body.style.background = 'linear-gradient(135deg, #4B79A1 0%, #283E51 100%)';
            break;
        case 'drizzle':
            body.style.background = 'linear-gradient(135deg, #89F7FE 0%, #66A6FF 100%)';
            break;
        case 'thunderstorm':
            body.style.background = 'linear-gradient(135deg, #2C3E50 0%, #000000 100%)';
            break;
        case 'snow':
            body.style.background = 'linear-gradient(135deg, #E6DEDD 0%, #D1C4E9 100%)';
            break;
        case 'mist':
        case 'fog':
            body.style.background = 'linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)';
            break;
        default:
            body.style.background = 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)';
    }
}

// Toggle temperature units
function toggleTemperatureUnit(unit) {
    if (!currentTempData) return;
    
    if (unit === 'celsius' && !isCelsius) {
        isCelsius = true;
        celsiusBtn.classList.add('active');
        fahrenheitBtn.classList.remove('active');
        
        // Convert to Celsius
        temperature.textContent = `${Math.round(currentTempData.temp)}°`;
        feelsLike.textContent = `${Math.round(currentTempData.feelsLike)}°`;
        
    } else if (unit === 'fahrenheit' && isCelsius) {
        isCelsius = false;
        fahrenheitBtn.classList.add('active');
        celsiusBtn.classList.remove('active');
        
        // Convert to Fahrenheit
        const tempF = (currentTempData.temp * 9/5) + 32;
        const feelsLikeF = (currentTempData.feelsLike * 9/5) + 32;
        
        temperature.textContent = `${Math.round(tempF)}°`;
        feelsLike.textContent = `${Math.round(feelsLikeF)}°`;
    }
}

// Utility functions
function showLoading() {
    loading.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    currentWeather.classList.add('hidden');
    forecastSection.classList.add('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    errorMessage.querySelector('p').textContent = message;
    errorMessage.classList.remove('hidden');
    currentWeather.classList.add('hidden');
    forecastSection.classList.add('hidden');
}

// Initialize app
function init() {
    console.log('Weather App initialized');
    
    // You can set a default city here if you want
    // getWeatherByCity('London');
}