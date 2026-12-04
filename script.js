// Weather dashboard — free Open-Meteo data, no API key.
// WMO weather codes, in plain words.
var WEATHER = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Fog with ice", 51: "Light drizzle", 53: "Drizzle",
  55: "Heavy drizzle", 56: "Freezing drizzle", 57: "Freezing drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light rain showers", 81: "Rain showers", 82: "Heavy rain showers",
  85: "Snow showers", 86: "Snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail"
};

function describe(code) { return WEATHER[code] || ("Weather code " + code); }

function showError(msg) {
  var el = document.getElementById("error");
  el.textContent = msg;
  el.hidden = false;
  document.getElementById("status").textContent = "";
}

function hideError() { document.getElementById("error").hidden = true; }

async function loadWeather(name, lat, lon, timezone) {
  hideError();
  document.getElementById("status").textContent = "Loading weather for " + name + "…";
  var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
    "&hourly=temperature_2m,precipitation_probability" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&forecast_days=3&timezone=" + encodeURIComponent(timezone);
  var res = await fetch(url);
  if (!res.ok) throw new Error("Weather service returned " + res.status);
  var data = await res.json();

  document.getElementById("place").textContent = name;
  document.getElementById("temp").textContent = Math.round(data.current.temperature_2m);
  document.getElementById("condition").textContent = describe(data.current.weather_code);
  document.getElementById("humidity").textContent = data.current.relative_humidity_2m;
  document.getElementById("wind").textContent = Math.round(data.current.wind_speed_10m);
  document.getElementById("updated").textContent = data.current.time.replace("T", " ");
  document.getElementById("current").hidden = false;

  var daysEl = document.getElementById("days");
  daysEl.innerHTML = "";
  data.daily.time.forEach(function (date, i) {
    var div = document.createElement("div");
    div.innerHTML = "<strong>" + date + "</strong>" +
      describe(data.daily.weather_code[i]) + "<br>" +
      Math.round(data.daily.temperature_2m_min[i]) + "° – " +
      Math.round(data.daily.temperature_2m_max[i]) + "°C<br>" +
      "Rain chance: " + (data.daily.precipitation_probability_max[i] == null ? "—" : data.daily.precipitation_probability_max[i] + "%");
    daysEl.appendChild(div);
  });
  document.getElementById("forecast").hidden = false;

  // Next 12 hours from now
  var now = new Date(data.current.time).getTime();
  var hoursEl = document.getElementById("hour-list");
  hoursEl.innerHTML = "";
  var shown = 0;
  data.hourly.time.forEach(function (t, i) {
    if (shown >= 12) return;
    if (new Date(t).getTime() < now) return;
    var div = document.createElement("div");
    div.innerHTML = "<strong>" + t.slice(11, 16) + "</strong><br>" +
      Math.round(data.hourly.temperature_2m[i]) + "°C<br>" +
      "Rain: " + (data.hourly.precipitation_probability[i] == null ? "—" : data.hourly.precipitation_probability[i] + "%");
    hoursEl.appendChild(div);
    shown++;
  });
  document.getElementById("hours").hidden = false;
  document.getElementById("status").textContent = "";
}

async function searchCity(name) {
  hideError();
  document.getElementById("status").textContent = "Looking up " + name + "…";
  var res = await fetch(
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(name) + "&count=1"
  );
  if (!res.ok) throw new Error("Place search returned " + res.status);
  var data = await res.json();
  if (!data.results || !data.results.length) {
    showError("Could not find a place called “" + name + "”. Try another spelling.");
    return;
  }
  var place = data.results[0];
  var label = place.name + (place.country ? ", " + place.country : "");
  await loadWeather(label, place.latitude, place.longitude, place.timezone);
}

document.getElementById("search-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var city = document.getElementById("city").value.trim();
  if (!city) return;
  searchCity(city).catch(function (err) { showError("Something went wrong: " + err.message); });
});

// Default: Dhaka, where I live.
loadWeather("Dhaka, Bangladesh", 23.81, 90.41, "Asia/Dhaka")
  .catch(function (err) { showError("Could not load the weather: " + err.message); });
