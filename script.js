
const today = new Date();
const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const APOD_START_DATE = new Date(1995, 5, 16);
const apodCache = new Map();
const monthPrefetchMap = new Map();
let activeFetchController = null;
let currentViewDate = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = new Date(todayDateOnly);
const API_BASE_URL = "https://api.nasa.gov/planetary/apod";
const calendar = document.getElementById("calendar");
const monthLabel = document.getElementById("month-label");
const prevMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function updateNavigationState() {
    const isAtStart = currentViewDate.getFullYear() === APOD_START_DATE.getFullYear() && currentViewDate.getMonth() === APOD_START_DATE.getMonth();
    const isAtCurrentMonth = currentViewDate.getFullYear() === todayDateOnly.getFullYear() && currentViewDate.getMonth() === todayDateOnly.getMonth();

    prevMonthButton.disabled = isAtStart;
    nextMonthButton.disabled = isAtCurrentMonth;
    monthLabel.textContent = `${currentViewDate.toLocaleString('default', { month: 'long' })} ${currentViewDate.getFullYear()}`;
}

function renderCalendar() {
    calendar.innerHTML = "";
    const viewYear = currentViewDate.getFullYear();
    const viewMonth = currentViewDate.getMonth();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
        const btn = document.createElement("button");
        btn.textContent = day;

        const date = new Date(viewYear, viewMonth, day);
        const isToday = date.getFullYear() === todayDateOnly.getFullYear() && date.getMonth() === todayDateOnly.getMonth() && date.getDate() === todayDateOnly.getDate();
        const isSelected = selectedDate && selectedDate.getFullYear() === viewYear && selectedDate.getMonth() === viewMonth && selectedDate.getDate() === day;
        const isFutureDay = date > todayDateOnly;

        if (isSelected || isToday) {
            btn.classList.add("selected");
        }

        if (isFutureDay) {
            btn.disabled = true;
            btn.setAttribute("aria-disabled", "true");
            btn.classList.add("disabled");
        } else {
            btn.addEventListener("click", () => {
                document.querySelectorAll("#calendar button").forEach(b => b.classList.remove("selected"));
                btn.classList.add("selected");
                selectedDate = date;
                loadAPOD(formatDate(date));
            });
        }

        calendar.appendChild(btn);
    }
}

prevMonthButton.addEventListener("click", () => {
    const previousMonth = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1);
    if (previousMonth < APOD_START_DATE) {
        return;
    }

    currentViewDate = previousMonth;
    selectedDate = new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 1);
    updateNavigationState();
    renderCalendar();
    loadAPOD(formatDate(selectedDate));
    prefetchMonthEntries(previousMonth);
});

nextMonthButton.addEventListener("click", () => {
    if (currentViewDate.getFullYear() === todayDateOnly.getFullYear() && currentViewDate.getMonth() === todayDateOnly.getMonth()) {
        return;
    }

    const nextMonth = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1);
    if (nextMonth > todayDateOnly) {
        return;
    }

    currentViewDate = nextMonth;
    selectedDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1);
    updateNavigationState();
    renderCalendar();
    loadAPOD(formatDate(selectedDate));
    prefetchMonthEntries(nextMonth);
});

updateNavigationState();
renderCalendar();

function setLoadingState(message = "Loading...") {
    const loader = document.getElementById("loader");
    const image = document.getElementById("apod-image");
    const description = document.getElementById("apod-description");

    loader.style.display = "block";
    description.textContent = message;

    if (!image.getAttribute("src")) {
        image.style.display = "none";
    }
}

function showErrorState(message) {
    const loader = document.getElementById("loader");
    const image = document.getElementById("apod-image");
    const description = document.getElementById("apod-description");

    loader.style.display = "none";
    description.textContent = message;

    if (image.getAttribute("src")) {
        image.style.display = "block";
    } else {
        image.style.display = "none";
    }
}

function renderAPOD(data) {
    const image = document.getElementById("apod-image");
    const loader = document.getElementById("loader");
    const description = document.getElementById("apod-description");

    if (data.media_type === "video") {
        loader.style.display = "none";
        image.style.display = "none";
        description.textContent = "This APOD entry is a video, so no image is available to display here.";
        return;
    }

    const previewUrl = data.url;
    const highResUrl = data.hdurl || data.url;
    if (!previewUrl) {
        showErrorState("The image for this APOD entry could not be loaded.");
        return;
    }

    const currentRequestDate = data.date;
    image.onload = () => {
        if (image.dataset.requestDate !== currentRequestDate) {
            return;
        }

        image.alt = data.title || "NASA APOD image";
        image.style.display = "block";
        loader.style.display = "none";
        description.textContent = data.explanation || "No description available.";
    };

    image.dataset.requestDate = currentRequestDate;
    image.src = previewUrl;

    if (highResUrl && highResUrl !== previewUrl) {
        const highResImage = new Image();
        highResImage.decoding = "async";
        highResImage.src = highResUrl;
        highResImage.onload = () => {
            if (image.dataset.requestDate !== currentRequestDate) {
                return;
            }
            image.src = highResUrl;
        };
    }
}

function prefetchImage(data) {
    const imageUrl = data?.hdurl || data?.url;
    if (!imageUrl) {
        return;
    }

    const preloader = new Image();
    preloader.decoding = "async";
    preloader.src = imageUrl;
}

function prefetchMonthEntries(date) {
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (monthPrefetchMap.has(monthKey)) {
        return monthPrefetchMap.get(monthKey);
    }

    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const request = fetch(`${API_BASE_URL}?api_key=${API_KEY}&start_date=${formatDate(start)}&end_date=${formatDate(end)}`, {
        cache: "force-cache"
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }
            return response.json();
        })
        .then(entries => {
            if (!Array.isArray(entries)) {
                return [];
            }

            entries.forEach(entry => {
                apodCache.set(entry.date, entry);
                prefetchImage(entry);
            });

            return entries;
        })
        .catch(error => {
            console.warn("Could not prefetch month data:", error);
            return [];
        });

    monthPrefetchMap.set(monthKey, request);
    return request;
}

function loadAPOD(date) {
    setLoadingState();

    if (activeFetchController) {
        activeFetchController.abort();
    }

    if (apodCache.has(date)) {
        renderAPOD(apodCache.get(date));
        return;
    }

    const controller = new AbortController();
    activeFetchController = controller;

    fetch(`${API_BASE_URL}?api_key=${API_KEY}&date=${date}`, {
        signal: controller.signal,
        cache: "force-cache"
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (controller.signal.aborted) {
                return;
            }

            apodCache.set(date, data);
            renderAPOD(data);
        })
        .catch(error => {
            if (error.name === "AbortError") {
                return;
            }

            console.error("Error fetching APOD data:", error);
            showErrorState("Failed to load today's picture. Showing the last available image instead.");
        })
        .finally(() => {
            if (activeFetchController === controller) {
                activeFetchController = null;
            }
        });
}

const todayFormatted = formatDate(today);
loadAPOD(todayFormatted);
prefetchMonthEntries(today);
