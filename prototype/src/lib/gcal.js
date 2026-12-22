// Reads next week's events from the student's own Google Calendar.
// Runs in the browser with a short-lived, read-only token that is never stored.
// Without a client ID the prototype uses the sample timetable instead.

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const LIVE_CALENDAR = Boolean(GOOGLE_CLIENT_ID);

const SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
const GSI = 'https://accounts.google.com/gsi/client';
const ZONE = 'Asia/Kolkata';

let loading;
/** Call when the sheet opens, so the Google popup can follow the tap directly. */
export function loadGoogle() {
  loading ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GSI;
    s.onload = resolve;
    s.onerror = () => { loading = null; s.remove(); reject(new Error('Google sign-in didn’t load. Check your connection.')); };
    document.head.appendChild(s);
  });
  return loading;
}

function getToken() {
  return new Promise((resolve, reject) => {
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPE,
        callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error('Google didn’t give access to your calendar.'))),
        error_callback: () => reject(new Error('The Google window was closed before you finished.')),
      })
      .requestAccessToken();
  });
}

/** Every event from `week[0]` to the end of its last day. */
export async function fetchGoogleEvents(week) {
  await loadGoogle();
  const token = await getToken();
  const events = [];
  let pageToken = '';
  do {
    const q = new URLSearchParams({
      timeMin: `${week[0].date}T00:00:00+05:30`,
      timeMax: `${week.at(-1).date}T23:59:59+05:30`,
      timeZone: ZONE,
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '250',
    });
    if (pageToken) q.set('pageToken', pageToken);
    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${q}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(res.status === 403 ? 'Calendar access was not allowed.' : 'Google Calendar didn’t respond. Try again.');
    const page = await res.json();
    events.push(...(page.items || []));
    pageToken = page.nextPageToken || '';
  } while (pageToken);
  return events;
}
