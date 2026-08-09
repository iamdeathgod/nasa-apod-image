# NASA APOD Image Viewer

A simple web app that fetches NASA's **Astronomy Picture of the Day (APOD)** and displays it with its description. Built as my first coding project for the Hack Club Stardance Challenge 🚀

## What it does

- Pulls today's picture and explanation directly from NASA's public API
- Displays the image and description automatically — no manual updates needed
- Shows a fallback message if the API request fails

## What I learned building this

- HTML structure and using element IDs to target content with JavaScript
- Fetching data from a real API using `fetch()` and Promises (`.then()`)
- Reading JSON responses and updating the DOM (`getElementById`, `.src`, `.textContent`)
- Basic error handling with `.catch()`
- Keeping API keys out of public repos using a separate config file + `.gitignore`

## Tech stack

- HTML
- CSS
- JavaScript (vanilla, no frameworks)
- [NASA APOD API](https://api.nasa.gov/)

## Live Test 
- https://iamdeathgod.github.io/nasa-apod-image/

## How to run it locally

1. Clone this repo:
   ```
   git clone https://github.com/iamdeathgod/nasa-apod-image
   ```
2. Get a free API key from [api.nasa.gov](https://api.nasa.gov/)
3. Create a file called `config.js` in the project folder:
   ```js
   const API_KEY = "YOUR_API_KEY_HERE";
   ```
4. Open `index.html` with the **Live Server** extension in VS Code (or any local server)

## Future improvements

- [✔] Style with CSS for a "space" theme
- [✔] Add a button to view previous days' pictures
- [✔] Handle days where APOD is a video instead of an image
- [✔] Add a loading spinner while the image fetches

## Credits

Built by iamdeathgod as part of [Hack Club Stardance](https://stardance.hackclub.com/) — summer 2026.

Data provided by [NASA's Open APIs](https://api.nasa.gov/).
