
const STORAGE_KEY = 'aero_recent_cities';
const MAX_CITIES = 5;

/**
 * Saves a successfully searched city into the browser's Local Storage
 * Attached to the global window object to be called from app.js
 * @param {string} city - The name of the city to save
 */
window.saveSearchHistory = (city) => {
    // 1. Retrieve existing history or initialize an empty array
    let recentCities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    // 2. Remove the city if it already exists to avoid duplicates
    recentCities = recentCities.filter(c => c.toLowerCase() !== city.toLowerCase());

    // 3. Add the newest search to the very beginning of the array
    recentCities.unshift(city);

    // 4. Ensure we don't exceed the max limit (e.g., keep only the last 5 searches)
    if (recentCities.length > MAX_CITIES) {
        recentCities.pop();
    }

    // 5. Save the updated array back to Local Storage (must be a string)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentCities));

    // 6. Immediately update the sidebar UI to reflect the change
    renderRecentCities();
};

/**
 * Reads Local Storage and updates the Recent Locations list in the DOM
 */
const renderRecentCities = () => {
    const listElement = document.getElementById('recent-cities-list');
    const recentCities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    listElement.innerHTML = ''; // Clear current list to prevent duplication

    // Empty state handling
    if (recentCities.length === 0) {
        listElement.innerHTML = '<li style="justify-content: center; color: var(--text-secondary); cursor: default;">No recent locations</li>';
        return;
    }

    // Generate list items for each saved city
    recentCities.forEach(city => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${city}</span> <i class="fa-solid fa-chevron-right" style="font-size: 0.8rem; opacity: 0.5;"></i>`;

        // Make the history item clickable to trigger a new search
        li.addEventListener('click', () => {
            const searchBox = document.getElementById('city-search');
            searchBox.value = city;
            
            // Dispatching an 'input' event forces the debounce search logic in app.js to fire
            searchBox.dispatchEvent(new Event('input'));
        });

        listElement.appendChild(li);
    });
};

// Render the history immediately when the script loads
document.addEventListener('DOMContentLoaded', renderRecentCities);