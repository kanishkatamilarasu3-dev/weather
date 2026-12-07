
const API_KEY = "c04c3f269b19b0d1738888319aa7862d";

let temperatureChart = null;


// WEATHER ICONS

function getWeatherIcon(condition) {

    const icons = {
        Clear: "☀️",
        Clouds: "☁️",
        Rain: "🌧️",
        Drizzle: "🌦️",
        Thunderstorm: "⛈️",
        Snow: "❄️",
        Mist: "🌫️",
        Haze: "🌫️",
        Fog: "🌁",
        Smoke: "🌫️",
        Dust: "🌪️"
    };

    return icons[condition] || "🌤️";
}


// MAIN WEATHER FUNCTION

async function getWeather() {

    const city = document.getElementById("cityInput").value.trim();

    const message = document.getElementById("message");

    if (!city) {
        message.innerText = "Please enter a city name!";
        return;
    }

    message.innerText = "Loading weather details...";

    try {

        // CURRENT WEATHER API

        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const currentResponse = await fetch(currentURL);

        const currentData = await currentResponse.json();

        if (!currentResponse.ok) {
            throw new Error(currentData.message || "Unable to get weather");
        }


        // DISPLAY CURRENT WEATHER

        document.getElementById("cityName").innerText =
            currentData.name + ", " + currentData.sys.country;

        document.getElementById("temperature").innerText =
            Math.round(currentData.main.temp) + "°C";

        document.getElementById("condition").innerText =
            currentData.weather[0].description;

        document.getElementById("humidity").innerText =
            currentData.main.humidity + "%";

        document.getElementById("wind").innerText =
            (currentData.wind.speed * 3.6).toFixed(1) + " km/h";

        document.getElementById("feels").innerText =
            Math.round(currentData.main.feels_like) + "°C";

        document.getElementById("clouds").innerText =
            currentData.clouds.all + "%";

        document.getElementById("weatherIcon").innerText =
            getWeatherIcon(currentData.weather[0].main);

        document.getElementById("date").innerText =
            new Date().toDateString();


        // HOURLY FORECAST API

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const forecastResponse = await fetch(forecastURL);

        const forecastData = await forecastResponse.json();

        if (!forecastResponse.ok) {
            throw new Error(forecastData.message || "Forecast unavailable");
        }


        // DISPLAY HOURLY FORECAST

        displayHourlyForecast(forecastData);

        // DISPLAY TEMPERATURE GRAPH

        displayTemperatureChart(forecastData);


        // SAVE SEARCH HISTORY

        saveHistory(currentData.name);

        message.innerText = "";

    }

    catch (error) {

        message.innerText = "⚠️ " + error.message;

    }
}


// HOURLY FORECAST FUNCTION

function displayHourlyForecast(data) {

    const container = document.getElementById("hourlyForecast");

    container.innerHTML = "";

    // First 8 forecast periods = approximately 24 hours

    const hours = data.list.slice(0, 8);

    hours.forEach(item => {

        const date = new Date(
            (item.dt + data.city.timezone) * 1000
        );

        const time = date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "UTC"
        });

        const icon = getWeatherIcon(item.weather[0].main);

        const temperature = Math.round(item.main.temp);

        const condition = item.weather[0].description;

        const card = document.createElement("div");

        card.className = "hourly-card";

        card.innerHTML = `
            <p class="time">${time}</p>

            <div class="icon">${icon}</div>

            <h3>${temperature}°C</h3>

            <p class="description">${condition}</p>
        `;

        container.appendChild(card);

    });

}


// TEMPERATURE GRAPH FUNCTION

function displayTemperatureChart(data) {

    const forecast = data.list.slice(0, 8);

    const labels = forecast.map(item => {

        const date = new Date(
            (item.dt + data.city.timezone) * 1000
        );

        return date.toLocaleTimeString("en-US", {
            hour: "numeric",
            timeZone: "UTC"
        });

    });

    const temperatures = forecast.map(item =>
        Math.round(item.main.temp)
    );


    const ctx = document.getElementById("temperatureChart");

    // Destroy old chart before creating a new one

    if (temperatureChart) {
        temperatureChart.destroy();
    }


    temperatureChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Temperature °C",

                data: temperatures,

                borderColor: "#FFD166",

                backgroundColor: "rgba(255,209,102,0.15)",

                borderWidth: 3,

                fill: true,

                tension: 0.4,

                pointRadius: 5,

                pointBackgroundColor: "#FFD166"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {
                        color: "#ffffff"
                    }

                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#ffffff"
                    },

                    grid: {
                        color: "rgba(255,255,255,0.1)"
                    }

                },

                y: {

                    title: {
                        display: true,
                        text: "Temperature (°C)",
                        color: "#ffffff"
                    },

                    ticks: {
                        color: "#ffffff"
                    },

                    grid: {
                        color: "rgba(255,255,255,0.1)"
                    }

                }

            }

        }

    });

}


// SEARCH HISTORY

function saveHistory(city) {

    let history =
        JSON.parse(localStorage.getItem("weatherHistory")) || [];

    history = history.filter(item =>
        item.toLowerCase() !== city.toLowerCase()
    );

    history.unshift(city);

    history = history.slice(0, 5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(history)
    );

    displayHistory();

}


function displayHistory() {

    const history =
        JSON.parse(localStorage.getItem("weatherHistory")) || [];

    const historyBox = document.getElementById("history");

    historyBox.innerHTML = "";

    if (history.length === 0) {

        historyBox.innerHTML = "<p>No recent searches</p>";

        return;

    }

    history.forEach(city => {

        const button = document.createElement("button");

        button.innerText = city;

        button.onclick = () => {

            document.getElementById("cityInput").value = city;

            getWeather();

        };

        historyBox.appendChild(button);

    });

}


// ENTER KEY SEARCH

document.getElementById("cityInput")
    .addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            getWeather();
        }

    });


// LOAD SEARCH HISTORY

displayHistory();
