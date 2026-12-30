// ======================================
// SMART CAMPUS NAVIGATION SYSTEM
// Dijkstra's Shortest Path Algorithm
// ======================================

// Campus locations
const locations = [
    "Main Gate",
    "Library",
    "CSE Block",
    "Computer Lab",
    "Auditorium",
    "Canteen",
    "Parking Area",
    "Admin Block"
];

// Connections between locations (distance in metres)
const edges = [
    [0, 1, 180],
    [0, 6, 90],
    [0, 7, 140],
    [1, 2, 120],
    [1, 4, 210],
    [1, 7, 100],
    [2, 3, 60],
    [2, 5, 190],
    [3, 5, 130],
    [4, 5, 110],
    [4, 7, 160],
    [5, 6, 230],
    [6, 7, 170]
];

// SVG positions for the illustrative campus map
const positions = [
    [90, 200],
    [240, 90],
    [390, 90],
    [550, 90],
    [390, 300],
    [550, 300],
    [90, 330],
    [240, 300]
];

// Create graph
const graph = locations.map(() => []);

edges.forEach(([from, to, distance]) => {
    graph[from].push({ node: to, distance });
    graph[to].push({ node: from, distance });
});

// HTML elements
const sourceSelect = document.getElementById("source");
const destinationSelect = document.getElementById("destination");
const findBtn = document.getElementById("findBtn");
const swapBtn = document.getElementById("swapBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const directions = document.getElementById("directions");
const map = document.getElementById("map");

// Populate dropdowns
function populateLocations() {
    locations.forEach((location, index) => {
        const option1 = document.createElement("option");
        option1.value = index;
        option1.textContent = location;

        const option2 = option1.cloneNode(true);

        sourceSelect.appendChild(option1);
        destinationSelect.appendChild(option2);
    });

    sourceSelect.value = "0";
    destinationSelect.value = "3";
}

// Dijkstra's algorithm
function dijkstra(start, end) {
    const n = locations.length;

    const distances = Array(n).fill(Infinity);
    const previous = Array(n).fill(null);
    const visited = Array(n).fill(false);

    distances[start] = 0;

    for (let i = 0; i < n; i++) {
        let current = -1;

        for (let j = 0; j < n; j++) {
            if (
                !visited[j] &&
                (current === -1 || distances[j] < distances[current])
            ) {
                current = j;
            }
        }

        if (current === -1 || distances[current] === Infinity) {
            break;
        }

        if (current === end) {
            break;
        }

        visited[current] = true;

        graph[current].forEach(edge => {
            const newDistance = distances[current] + edge.distance;

            if (newDistance < distances[edge.node]) {
                distances[edge.node] = newDistance;
                previous[edge.node] = current;
            }
        });
    }

    if (distances[end] === Infinity) {
        return null;
    }

    const path = [];
    let current = end;

    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }

    return {
        path: path,
        distance: distances[end]
    };
}

// Draw campus connection map
function drawMap(route = []) {
    map.innerHTML = "";

    // Draw connections
    edges.forEach(([from, to, distance]) => {
        const [x1, y1] = positions[from];
        const [x2, y2] = positions[to];

        const isRoute = route.some((node, index) => {
            return (
                index < route.length - 1 &&
                (
                    (node === from && route[index + 1] === to) ||
                    (node === to && route[index + 1] === from)
                )
            );
        });

        const line = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "line"
        );

        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute(
            "class",
            isRoute ? "edge route-edge" : "edge"
        );

        map.appendChild(line);

        // Distance label
        const text = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "text"
        );

        text.setAttribute("x", (x1 + x2) / 2);
        text.setAttribute("y", (y1 + y2) / 2 - 8);
        text.setAttribute("class", "edge-label");
        text.textContent = distance + "m";

        map.appendChild(text);
    });

    // Draw locations
    positions.forEach(([x, y], index) => {
        const isActive = route.includes(index);

        const circle = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle"
        );

        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", "13");
        circle.setAttribute(
            "class",
            isActive ? "node active" : "node"
        );

        map.appendChild(circle);

        const label = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "text"
        );

        label.setAttribute("x", x);
        label.setAttribute("y", y + 30);
        label.setAttribute("class", "node-label");
        label.textContent = locations[index];

        map.appendChild(label);
    });
}

// Find shortest route
function findRoute() {
    const source = Number(sourceSelect.value);
    const destination = Number(destinationSelect.value);

    if (source === destination) {
        result.innerHTML = `
            <h3>Same Location Selected</h3>
            <p>Please select two different locations.</p>
        `;

        directions.innerHTML = `
            <h3>Route Directions</h3>
            <p>Choose a different destination to continue.</p>
        `;

        drawMap();
        return;
    }

    const answer = dijkstra(source, destination);

    if (!answer) {
        result.innerHTML = `
            <h3>No Route Found</h3>
            <p>There is no available connection.</p>
        `;
        drawMap();
        return;
    }

    const pathNames = answer.path.map(
        index => locations[index]
    );

    const walkingMinutes = Math.ceil(answer.distance / 80);

    result.innerHTML = `
        <h3>Shortest Route Found! 🎯</h3>

        <p><strong>From:</strong> ${locations[source]}</p>

        <p><strong>To:</strong> ${locations[destination]}</p>

        <div class="route-distance">
            ${answer.distance} metres
        </div>

        <p>Estimated walking time: ${walkingMinutes} minutes</p>

        <p><strong>Route:</strong></p>

        <p>${pathNames.join(" → ")}</p>
    `;

    // Step-by-step directions
    let directionHTML = `
        <h3>Route Directions 🧭</h3>
        <div class="direction-list">
    `;

    answer.path.forEach((node, index) => {
        let message = "";

        if (index === 0) {
            message = "Start your journey here.";
        } else if (index === answer.path.length - 1) {
            message = "You have reached your destination!";
        } else {
            message = "Continue towards the next location.";
        }

        directionHTML += `
            <div class="direction-step">
                <span>${index + 1}</span>
                <div>
                    <strong>${locations[node]}</strong>
                    <p>${message}</p>
                </div>
            </div>
        `;
    });

    directionHTML += `</div>`;

    directions.innerHTML = directionHTML;

    // Highlight route on map
    drawMap(answer.path);
}

// Swap locations
swapBtn.addEventListener("click", () => {
    const temp = sourceSelect.value;

    sourceSelect.value = destinationSelect.value;
    destinationSelect.value = temp;

    findRoute();
});

// Find button
findBtn.addEventListener("click", findRoute);

// Reset button
resetBtn.addEventListener("click", () => {
    sourceSelect.value = "0";
    destinationSelect.value = "3";

    result.innerHTML = `
        <h3>Ready to Navigate?</h3>
        <p>Your route information will appear here.</p>
    `;

    directions.innerHTML = `
        <h3>Route Directions</h3>
        <p>Find a route to see step-by-step directions.</p>
    `;

    drawMap();
});

// Initial setup
populateLocations();
drawMap();
/* =====================================
   INTERACTIVE CAMPUS EXPLORER
===================================== */

(() => {

    const campusInfoByIndex = {
        0: {
            description: "The main entrance of the campus. Start your campus journey from here.",
            category: "Campus Entrance"
        },
        1: {
            description: "A learning space where students can study, read and access educational resources.",
            category: "Academic Facility"
        },
        2: {
            description: "The Computer Science and Engineering department building.",
            category: "Academic Building"
        },
        3: {
            description: "A computer laboratory for programming, practical sessions and technical learning.",
            category: "Laboratory"
        },
        4: {
            description: "A venue for seminars, presentations, cultural activities and campus events.",
            category: "Event Facility"
        },
        5: {
            description: "A campus food area where students can take breaks and have refreshments.",
            category: "Food Facility"
        },
        6: {
            description: "The designated parking location in this campus demonstration.",
            category: "Parking Facility"
        },
        7: {
            description: "The administrative building for campus-related office activities.",
            category: "Administrative Building"
        }
    };

    const buildings = document.querySelectorAll(".building");

    const buildingName = document.getElementById("buildingName");
    const buildingDescription = document.getElementById("buildingDescription");
    const buildingCategory = document.getElementById("buildingCategory");

    const navigateBuilding = document.getElementById("navigateBuilding");

    const campusGround = document.querySelector(".campus-ground");

    let selectedLocation = null;
    let mapScale = 1;

    // BUILDING CLICK FUNCTION

    buildings.forEach(building => {

        building.addEventListener("click", () => {

            const locationIndex = Number(building.dataset.location);

            selectedLocation = locationIndex;

            // Remove previous selection
            buildings.forEach(item => {
                item.classList.remove("selected");
            });

            // Highlight selected building
            building.classList.add("selected");

            // Update information panel
            buildingName.textContent = locations[locationIndex];

            buildingDescription.textContent =
                campusInfoByIndex[locationIndex].description;

            buildingCategory.textContent =
                campusInfoByIndex[locationIndex].category;

            // Enable navigation button
            navigateBuilding.disabled = false;

        });

    });

    // NAVIGATE TO SELECTED BUILDING

    navigateBuilding.addEventListener("click", () => {

        if (selectedLocation === null) {
            return;
        }

        destinationSelect.value = String(selectedLocation);

        // Prevent same source and destination
        if (sourceSelect.value === destinationSelect.value) {
            sourceSelect.value = selectedLocation === 0 ? "1" : "0";
        }

        // Run existing Dijkstra function
        findRoute();

        // Scroll to navigation section
        const navigatorSection = document.getElementById("navigator");

        if (navigatorSection) {
            navigatorSection.scrollIntoView({
                behavior: "smooth"
            });
        }

    });

    // ZOOM IN

    document.getElementById("zoomIn").addEventListener("click", () => {

        mapScale = Math.min(mapScale + 0.1, 1.6);

        campusGround.style.setProperty("--map-scale", mapScale);

    });

    // ZOOM OUT

    document.getElementById("zoomOut").addEventListener("click", () => {

        mapScale = Math.max(mapScale - 0.1, 0.7);

        campusGround.style.setProperty("--map-scale", mapScale);

    });

    // RESET MAP VIEW

    document.getElementById("mapReset").addEventListener("click", () => {

        mapScale = 1;

        campusGround.style.setProperty("--map-scale", mapScale);

    });

})();
