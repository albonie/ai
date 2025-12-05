var API_KEY = "";
var CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
var FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

var cityInput = document.getElementById("cityInput");
var unitsSelect = document.getElementById("unitsSelect");
var searchButton = document.getElementById("searchButton");
var cardsContainer = document.getElementById("cardsContainer");
var errorBox = document.getElementById("error");

searchButton.addEventListener("click", function () {
    let city = cityInput.value.trim();
    let units = unitsSelect.value;

    errorBox.textContent = "";
    cardsContainer.innerHTML = "";

    if (!city) {
        errorBox.textContent = "Podaj nazwę miasta.";
        return;
    }

    loadCurrentWeather(city, units);
    loadForecast(city, units);
});

function loadCurrentWeather(city, units) {
    let xhr = new XMLHttpRequest();

    let url = CURRENT_URL
        + "?q=" + encodeURIComponent(city)
        + "&units=" + encodeURIComponent(units)
        + "&lang=pl"
        + "&appid=" + API_KEY;

    xhr.open("GET", url, true);

    xhr.onload = function () {
        if (xhr.status === 200) {
            try {
                console.log("XHR: " + xhr.responseText)
                let data = JSON.parse(xhr.responseText);
                createCurrentWeatherCard(data);
            } catch (e) {
                errorBox.textContent = "Błąd podczas przetwarzania danych aktualnej pogody.";
            }
        } else {
            errorBox.textContent = "Nie udało się pobrać aktualnej pogody (kod " + xhr.status + ").";
        }
    };

    xhr.onerror = function () {
        errorBox.textContent = "Błąd sieci podczas pobierania aktualnej pogody.";
    };

    xhr.send();
}

function loadForecast(city, units) {
    let url = FORECAST_URL
        + "?q=" + encodeURIComponent(city)
        + "&units=" + encodeURIComponent(units)
        + "&lang=pl"
        + "&appid=" + API_KEY;

    fetch(url)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Błąd HTTP: " + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            console.log("FETCH:", data);
            createForecastCards(data);
        })
        .catch(function (error) {
            errorBox.textContent = "Nie udało się pobrać prognozy: " + error.message;
        });
}

function createCurrentWeatherCard(data) {
    let card = document.createElement("div");
    card.className = "weather-card current-card";

    let title = document.createElement("h3");
    title.textContent = "Aktualnie: " + data.name + ", " + data.sys.country;

    let main = document.createElement("div");
    main.className = "weather-main";

    let tempText = "Temperatura: " + data.main.temp;
    if (unitsSelect.value === "metric") {
        tempText += " °C";
    } else if (unitsSelect.value === "imperial") {
        tempText += " °F";
    } else {
        tempText += " K";
    }

    let desc = "";
    if (data.weather && data.weather.length > 0) {
        desc = data.weather[0].description;
    }

    main.textContent = tempText + " | " + desc;

    let extra = document.createElement("div");
    extra.className = "weather-extra";
    extra.textContent =
        "Wilgotność: " + data.main.humidity + "%, " +
        "Zachmurzenie: " + data.clouds.all + "%, " +
        "Wiatr: " + data.wind.speed + " m/s";

    card.appendChild(title);
    card.appendChild(main);
    card.appendChild(extra);

    cardsContainer.appendChild(card);
}

function createForecastCards(data) {
    if (!data.list || data.list.length === 0) {
        return;
    }

    var daysMap = {};

    for (var i = 0; i < data.list.length; i++) {
        var item = data.list[i];
        var dateText = item.dt_txt;
        var parts = dateText.split(" ");
        var dateOnly = parts[0];
        var timePart = parts[1];
        var hour = parseInt(timePart.split(":")[0], 10);

        if (!daysMap[dateOnly]) {
            daysMap[dateOnly] = {
                any: item,
                day: null,
                night: null
            };
        }

        if (hour === 14) {
            daysMap[dateOnly].day = item;
        }

        if (hour === 2) {
            daysMap[dateOnly].night = item;
        }
    }

    var dates = Object.keys(daysMap).sort();

    var today = new Date();
    var todayStr = today.toISOString().split("T")[0];

    var dayIndex = 1;

    for (var j = 0; j < dates.length; j++) {
        var d = dates[j];
        if (d === todayStr) {
            continue;
        }

        var info = daysMap[d];

        var dayItem = info.day || info.any;
        var nightItem = info.night || info.any;

        var card = document.createElement("div");
        card.className = "weather-card";

        var title = document.createElement("h3");
        title.textContent = "+" + dayIndex + " dni";

        var subtitle = document.createElement("div");
        subtitle.className = "card-subtitle";
        subtitle.textContent = d;

        var main = document.createElement("div");
        main.className = "weather-main";

        var unitSymbol = " K";
        if (unitsSelect.value === "metric") {
            unitSymbol = " °C";
        } else if (unitsSelect.value === "imperial") {
            unitSymbol = " °F";
        }

        var desc = "";
        if (dayItem.weather && dayItem.weather.length > 0) {
            desc = dayItem.weather[0].description;
        }

        var dayTempStr = dayItem.main.temp + unitSymbol;
        var nightTempStr = nightItem.main.temp + unitSymbol;

        main.textContent = "Dzień: " + dayTempStr + ", Noc: " + nightTempStr + " | " + desc;

        var extra = document.createElement("div");
        extra.className = "weather-extra";
        extra.textContent =
            "Wilgotność: " + dayItem.main.humidity + "%, " +
            "Zachmurzenie: " + dayItem.clouds.all + "%, " +
            "Wiatr: " + dayItem.wind.speed + " m/s";

        card.appendChild(title);
        card.appendChild(subtitle);
        card.appendChild(main);
        card.appendChild(extra);

        cardsContainer.appendChild(card);

        dayIndex = dayIndex + 1;
    }
}
