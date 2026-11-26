// Medicine Tracker - frontend script.
//
// The backend API runs at BASE_URL (default http://localhost:8000).
//
// TASKS
// -----
// Core task 1: implement fetchMedicines() and renderMedicines(data) so the page
//   fetches /medicines and displays it WITHOUT crashing on missing or invalid
//   data. The data contains records with a null name, an empty-string name, a
//   missing name, a null price, a missing price, and a non-numeric price. Decide
//   how to display each case (e.g. show "Unknown" or flag it) without throwing.
//
// Core task 2: implement fetchUnreliable() so it calls /medicines/unreliable,
//   shows a useful message in the #error area when it fails, and retries
//   sensibly. Do NOT hammer the server: use a small number of retries with a
//   short delay between them, and give up cleanly after a few tries. The
//   endpoint fails about 30% of the time.
//
// Stretch: add an average-price endpoint in backend/main.py and call it here.

const BASE_URL = "http://localhost:8000";

// DOM elements (already present in index.html - no layout work needed).
const resultsEl = document.getElementById("results");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");

/**
 * TODO (Core task 1): fetch the list of medicines from /medicines.
 * Return the medicines array. Surface network/HTTP errors so the caller can show them.
 */
async function fetchMedicines() {
    // TODO: fetch(`${BASE_URL}/medicines`), check response.ok, return the data.
    const response = await fetch(`${BASE_URL}/medicines`);

    // Checks if fetch was successful, if not throws an error to be handled by the caller
    if (!response.ok) {
        throw new Error("Failed to fetch medicines");
    }

    // Parse the JSON response and return the medicines array
    const data = await response.json();

    // Return the medicines array from the fetched data
    return data.medicines;
}

/**
 * TODO (Core task 1): render the medicines into #results without crashing on
 * missing or invalid fields. Handle: null name, empty-string name, missing name,
 * null price, missing price, non-numeric price. Show something sensible for each.
 * TODO: clear the #error area on success.
 */
function renderMedicines(data) {
    // TODO: build a table (the .results styles expect a <table>), iterate the
    // records, and render each row safely. Use the .invalid class to flag bad
    // values if you like.

    // Create a table element to display the medicines
    const table = document.createElement("table");

    // Add table headers for Name and Price
    table.innerHTML = `
        <tr>
            <th>Name</th>
            <th>Price</th>
        </tr>
    `;

    // Iterate through the medicines data and create table rows for each medicine
    for (const medicine of data) {
        // extract name and price
        let name = medicine.name;
        let price = medicine.price;

        // Handle missing or invalid name
        if (typeof name !== "string" || name.trim() === "") {
            name = "Unknown";
        }

        // Handle missing or invalid price
        if (typeof price !== "number" || !Number.isFinite(price)) {
            price = "Price unavailable";
        } else {
            price = `£${price.toFixed(2)}`;
        }

        // Create a new row in the table for the current medicine
        const row = table.insertRow();

        // Insert cells for name and price, and set their text content
        row.insertCell().textContent = name;
        row.insertCell().textContent = price;
    }

    // Append the constructed table to the results element in the DOM
    resultsEl.appendChild(table);
}

/**
 * TODO (Core task 2): fetch from /medicines/unreliable with sensible retries.
 * Retry a few times with a short delay between attempts (do not hammer the
 * server). When you give up, show a useful message in #error. On success,
 * render the data and clear #error. Show/hide the #loading area while working.
 */
async function fetchUnreliable() {
    // TODO: implement the retry loop here.
    const maxAttempts = 3;

    // Loops through a maximum number of attempts to fetch the unreliable medicines
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            // Make the API call to fetch unreliable medicines
            const response = await fetch(`${BASE_URL}/medicines/unreliable`);

            // Check if the response is successful
            if (!response.ok) {
                throw new Error("Medicine service unavailable");
            }

            // Parse the JSON response
            const data = await response.json();

            // display the medicines and hide the loading indicator
            renderMedicines(data.medicines);
            loadingEl.hidden = true;
            return;

        } catch (error) {
            if (attempt < maxAttempts) {
                errorEl.textContent = `Attempt ${attempt} failed. Retrying in 1 second...`;

                await new Promise(resolve => setTimeout(resolve, 1000));
            } else {
                errorEl.textContent = "Unable to load medicines after 3 attempts. Please try again later.";
            }
        }
    }

    // Hide the loading indicator after all attempts
    loadingEl.hidden = true;

}

// ---- Button wiring (already works - no need to change) ----
document.getElementById("load-medicines").addEventListener("click", async () => {
    // TODO: call fetchMedicines() then renderMedicines(data),
    // showing #loading and clearing #error appropriately.
    
    const data = await fetchMedicines();
    renderMedicines(data);
    
});

document.getElementById("load-unreliable").addEventListener("click", async () => {
    // TODO: call fetchUnreliable().
    await fetchUnreliable();
});
