var map;
var userMarker = null;
var piecesCount = 16;
var puzzleReady = false;

window.addEventListener("load", function () {
    initMap();
    createEmptyGrid();
    initButtons();
});

function initMap() {
    map = L.map("map").setView([52.0, 19.0], 6);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap"
    }).addTo(map);
}

function createEmptyGrid() {
    let grid = document.getElementById("puzzle-grid");
    let i;

    grid.innerHTML = "";

    for (i = 0; i < piecesCount; i++) {
        let cell = document.createElement("div");
        cell.className = "grid-cell";
        cell.dataset.index = i;

        cell.addEventListener("dragover", onCellDragOver);
        cell.addEventListener("drop", onCellDrop);

        grid.appendChild(cell);
    }
}

function initButtons() {
    let btnLocation = document.getElementById("btnLocation");
    let btnDownload = document.getElementById("btnDownload");
    let btnNotifications = document.getElementById("btnNotifications");

    btnLocation.addEventListener("click", onMyLocationClick);
    btnDownload.addEventListener("click", onDownloadMapClick);
    btnNotifications.addEventListener("click", onNotificationsClick);
}



function onMyLocationClick() {
    let coordsDiv = document.getElementById("coords");

    if (!navigator.geolocation) {
        alert("Twoja przeglądarka nie wspiera geolokalizacji.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            let lat = position.coords.latitude;
            let lng = position.coords.longitude;

            coordsDiv.textContent =
                "Współrzędne: " +
                lat.toFixed(5) +
                ", " +
                lng.toFixed(5);

            if (userMarker !== null) {
                map.removeLayer(userMarker);
            }

            userMarker = L.marker([lat, lng]).addTo(map);

            map.setView([lat, lng], 13);
        },
        function (error) {
            alert("Nie udało się pobrać lokalizacji użytkownika.");
            console.log(error);
        }
    );
}


function onNotificationsClick() {
    if (!("Notification" in window)) {
        alert("Przeglądarka nie wspiera powiadomień systemowych.");
        return;
    }

    Notification.requestPermission().then(function (result) {
        if (result === "granted") {
            alert("Powiadomienia zostały włączone.");
        } else if (result === "denied") {
            alert("Odrzucono zgodę na powiadomienia.");
        } else {
            alert("Status powiadomień: " + result);
        }
    });
}


function onDownloadMapClick() {
    if (typeof leafletImage !== "function") {
        alert("Plugin leaflet-image nie jest dostępny.");
        return;
    }

    leafletImage(map, function (err, canvas) {
        if (err) {
            console.log(err);
            alert("Nie udało się wygenerować obrazu mapy.");
            return;
        }

        createPuzzleFromCanvas(canvas);
    });
}

function createPuzzleFromCanvas(canvas) {
    let piecesContainer = document.getElementById("pieces");
    let i;

    piecesContainer.innerHTML = "";
    createEmptyGrid();

    let width = canvas.width;
    let height = canvas.height;

    let cols = 4;
    let rows = 4;
    let pieceWidth = Math.floor(width / cols);
    let pieceHeight = Math.floor(height / rows);

    let indexes = [];
    for (i = 0; i < piecesCount; i++) {
        indexes.push(i);
    }

    shuffleArray(indexes);

    for (i = 0; i < piecesCount; i++) {
        let index = indexes[i];
        let col = index % cols;
        let row = Math.floor(index / cols);

        let pieceCanvas = document.createElement("canvas");
        pieceCanvas.width = pieceWidth;
        pieceCanvas.height = pieceHeight;

        let ctx = pieceCanvas.getContext("2d");

        ctx.drawImage(
            canvas,
            col * pieceWidth,
            row * pieceHeight,
            pieceWidth,
            pieceHeight,
            0,
            0,
            pieceWidth,
            pieceHeight
        );

        let dataUrl = pieceCanvas.toDataURL();

        let pieceDiv = document.createElement("div");
        pieceDiv.className = "piece";
        pieceDiv.draggable = true;
        pieceDiv.dataset.index = index;
        pieceDiv.style.backgroundImage = "url(" + dataUrl + ")";

        pieceDiv.addEventListener("dragstart", onPieceDragStart);

        piecesContainer.appendChild(pieceDiv);
    }

    puzzleReady = true;
    alert("Puzzle zostały utworzone. Ułóż je w siatce 4 x 4.");
}

function shuffleArray(array) {
    let i, j, tmp;
    for (i = array.length - 1; i > 0; i--) {
        j = Math.floor(Math.random() * (i + 1));
        tmp = array[i];
        array[i] = array[j];
        array[j] = tmp;
    }
}

function onPieceDragStart(event) {
    event.dataTransfer.setData("text/plain", event.target.dataset.index);
}

function onCellDragOver(event) {
    event.preventDefault();
}

function onCellDrop(event) {
    event.preventDefault();

    if (!puzzleReady) {
        alert("Najpierw pobierz mapę i utwórz puzzle.");
        return;
    }

    let pieceIndex = event.dataTransfer.getData("text/plain");
    let cell = event.currentTarget;

    let allPieces = document.querySelectorAll(".piece");
    let i;
    let piece = null;

    for (i = 0; i < allPieces.length; i++) {
        if (allPieces[i].dataset.index === pieceIndex) {
            piece = allPieces[i];
            break;
        }
    }

    if (!piece) {
        return;
    }

    let existingPiece = cell.querySelector(".piece");
    if (existingPiece && existingPiece !== piece) {
        let piecesContainer = document.getElementById("pieces");
        piecesContainer.appendChild(existingPiece);
    }

    cell.innerHTML = "";
    cell.appendChild(piece);

    checkPuzzleState();
}

function checkPuzzleState() {
    let cells = document.querySelectorAll(".grid-cell");
    let correct = 0;
    let i;

    for (i = 0; i < cells.length; i++) {
        let cell = cells[i];
        let expectedIndex = cell.dataset.index;
        let piece = cell.querySelector(".piece");

        if (piece && piece.dataset.index === expectedIndex) {
            correct = correct + 1;
            cell.classList.add("correct");
        } else {
            cell.classList.remove("correct");
        }
    }

    if (correct === piecesCount) {
        console.log("Wszystkie puzzle zostały poprawnie ułożone!")
        console.log("Correct: " + correct)
        console.log("Piece count: " + piecesCount)
        showWinNotification();
    }
}

function showWinNotification() {
    if (!("Notification" in window)) {
        alert("Gratulacje! Ułożyłeś poprawnie mapę.");
        return;
    }

    if (Notification.permission === "granted") {
        let notification = new Notification("Gratulacje!", {
            body: "Ułożyłeś poprawnie mapę z puzzli.",
        });
        console.log(notification);
    } else {
        alert("Gratulacje! Ułożyłeś poprawnie mapę (brak zgody na powiadomienia).");
    }
}
