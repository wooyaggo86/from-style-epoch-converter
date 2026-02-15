/**
 * Formats a date object to RFC 3339 string with timezone offset.
 * @param {Date} date 
 * @param {string} timeZone IANA timezone string
 * @returns {string} RFC 3339 formatted string
 */
export function formatRFC3339(date, timeZone) {
    // Use Intl.DateTimeFormat to get the parts in the target timezone
    const options = {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        fractionalSecondDigits: 3,
        hour12: false,
        timeZoneName: 'longOffset'
    };

    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(date);

    const getPart = (type) => parts.find(p => p.type === type).value;

    const year = getPart('year');
    const month = getPart('month');
    const day = getPart('day');
    const hour = getPart('hour');
    const minute = getPart('minute');
    const second = getPart('second');
    const fractional = getPart('fractionalSecond'); // already includes dot if present? No, usually just digits.
    const timeZoneName = getPart('timeZoneName'); // e.g., "GMT-05:00" or simple offset

    // Clean up timezone offset
    // Intl returns "GMT-05:00" or "UTC"
    let offset = timeZoneName.replace('GMT', '');
    if (offset === 'UTC') offset = 'Z';
    if (!offset) offset = 'Z'; // Default to Z if empty

    // format: YYYY-MM-DDTHH:mm:ss.sss+00:00
    return `${year}-${month}-${day}T${hour}:${minute}:${second}.${fractional}${offset}`;
}

/**
 * Tries to parse epoch from URL query string.
 * Supports /?<epoch> or /?epoch=<epoch>
 * @returns {number|null} timestamp in milliseconds or null
 */
export function getEpochFromUrl() {
    const search = window.location.search;
    if (!search) return null;

    // Case 1: /?1700000000
    const query = search.substring(1);
    if (/^\d+$/.test(query)) {
        return normalizeEpoch(parseInt(query, 10));
    }

    // Case 2: /?epoch=1700000000
    const params = new URLSearchParams(search);
    const epochParam = params.get('query') || params.get('q') || params.get('epoch') || params.get('time');
    if (epochParam && /^\d+$/.test(epochParam)) {
        return normalizeEpoch(parseInt(epochParam, 10));
    }

    return null;
}

/**
 * Heuristic to detect if epoch is seconds or milliseconds.
 * If year is < 1973 (very small number for seconds-based timestamp in 2020s), assume seconds? 
 * Actually, 10 digits = seconds (valid until 2286), 13 digits = ms.
 * @param {number} epoch 
 * @returns {number} epoch in milliseconds
 */
function normalizeEpoch(epoch) {
    const digits = String(epoch).length;
    if (digits <= 10) {
        return epoch * 1000;
    }
    return epoch;
}
