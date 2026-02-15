import './style.css';
import { formatRFC3339, getEpochFromUrl } from './timeUtils.js';

const app = document.querySelector('#app');

// State
let state = {
    epoch: getEpochFromUrl(), // null if not in URL
    timezone: localStorage.getItem('timezone-preference') || Intl.DateTimeFormat().resolvedOptions().timeZone,
    isPaused: Boolean(getEpochFromUrl()) // Pause if URL has epoch, otherwise tick
};

// If no epoch provided, start with current time
if (state.epoch === null) {
    state.epoch = Date.now();
    state.isPaused = false;
}

// Render UI Components
function render() {
    app.innerHTML = `
    <div class="converter-card">
      <h1 class="title">Epoch Converter</h1>
      
      <div class="input-group">
        <label for="epoch-input">Epoch Timestamp</label>
        <div class="input-wrapper">
          <input type="number" id="epoch-input" value="${state.epoch}" />
          <button id="now-btn" title="Reset to Now">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </button>
        </div>
      </div>

      <div class="result-group">
        <label>Local Time (RFC 3339)</label>
        <div class="display-box" id="result-display">
          ${formatRFC3339(new Date(Number(state.epoch)), state.timezone)}
        </div>
      </div>

      <div class="settings-group">
        <label for="timezone-select">Timezone Override</label>
        <select id="timezone-select">
          <option value="${Intl.DateTimeFormat().resolvedOptions().timeZone}">Local (${Intl.DateTimeFormat().resolvedOptions().timeZone})</option>
          <option value="UTC">UTC</option>
          <option value="America/New_York">New York</option>
          <option value="Europe/London">London</option>
          <option value="Asia/Tokyo">Tokyo</option>
          <option value="Australia/Sydney">Sydney</option>
        </select>
      </div>
    </div>
  `;

    // Attach Events
    attachEvents();
    updateSelectValue();
}

function attachEvents() {
    const input = document.getElementById('epoch-input');
    const select = document.getElementById('timezone-select');
    const resultDisplay = document.getElementById('result-display');
    const nowBtn = document.getElementById('now-btn');

    // Input Change
    input.addEventListener('input', (e) => {
        state.epoch = e.target.value;
        state.isPaused = true;
        updateDisplay();
    });

    // Timezone Change
    select.addEventListener('change', (e) => {
        state.timezone = e.target.value;
        localStorage.setItem('timezone-preference', state.timezone);
        updateDisplay();
    });

    // Now Button
    nowBtn.addEventListener('click', () => {
        state.isPaused = false;
        state.epoch = Date.now();
        input.value = state.epoch;
        updateDisplay();
    });

    // Copy to Clipboard
    resultDisplay.addEventListener('click', () => {
        const text = resultDisplay.innerText;
        navigator.clipboard.writeText(text).then(() => {
            // Show generic toast or feedback? For now, just a console log or quick visual feedback
            resultDisplay.classList.add('copied');
            setTimeout(() => resultDisplay.classList.remove('copied'), 1000);
        });
    });
}

function updateSelectValue() {
    const select = document.getElementById('timezone-select');
    if (select) {
        // Check if the current timezone is in the options, if not add it
        const options = Array.from(select.options).map(o => o.value);
        if (!options.includes(state.timezone)) {
            const option = document.createElement('option');
            option.value = state.timezone;
            option.text = state.timezone;
            select.add(option);
        }
        select.value = state.timezone;
    }
}

function updateDisplay() {
    const resultDisplay = document.getElementById('result-display');
    const input = document.getElementById('epoch-input');
    if (resultDisplay) {
        try {
            // Handle potential invalid dates
            const date = new Date(Number(state.epoch));
            if (isNaN(date.getTime())) {
                resultDisplay.innerText = "Invalid Epoch";
            } else {
                resultDisplay.innerText = formatRFC3339(date, state.timezone);
            }
        } catch (e) {
            resultDisplay.innerText = "Error";
        }
    }
}

// Loop for "Now" mode
setInterval(() => {
    if (!state.isPaused) {
        state.epoch = Date.now();
        const input = document.getElementById('epoch-input');
        if (input && document.activeElement !== input) {
            input.value = state.epoch;
        }
        updateDisplay();
    }
}, 1000);

// Initial Render
render();
