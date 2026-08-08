
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth(); // 0 = January , 11 = December
const daysInMonth = new Date(year, month + 1, 0).getDate(); // Get number of days in the current month
const monthName = today.toLocaleString('default', { month: 'long' });
document.getElementById("month-label").textContent = `${monthName} ${year}`;
for (let day = 1; day <= daysInMonth; day++) {
    const btn = document.createElement("button");
    btn.textContent = day;
    btn.addEventListener("click", () => {
        // remove highlight from all buttons first
        document.querySelectorAll("#calendar button").forEach(b => b.classList.remove("selected"));
        // add highlight to the clicked one
        btn.classList.add("selected");

        const clickedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        loadAPOD(clickedDate);
    })
    document.getElementById("calendar").appendChild(btn);
}

function loadAPOD(date) {
    // show loader, hide image, show loading text
    document.getElementById("loader").style.display = "block";
    document.getElementById("apod-image").style.display = "none";
    document.getElementById("apod-description").textContent = "Loading...";

    fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${date}`)
        .then(response => response.json())
        .then(data => {
            const img = document.getElementById("apod-image");
            img.onload = () => {
                document.getElementById("loader").style.display = "none";
                img.style.display = "block";
            };
            img.src = data.url;
            document.getElementById("apod-description").textContent = data.explanation;
        })
        .catch(error => {
            document.getElementById("loader").style.display = "none";
            console.error("Error fetching APOD data:", error);
            document.getElementById("apod-description").textContent = "Failed to load today's picture.";
        });
}

const todayFormatted = today.toISOString().split('T')[0];
loadAPOD(todayFormatted);
