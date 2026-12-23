export default async function handler(req, res) {
  const user = req.query.user || "dymkax";

  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  let artist = "BRAK DANYCH";
  let track = "Nic teraz nie leci";
  let status = "OFFLINE";

  const headers = {
    "User-Agent": `lb-crt/1.0 (https://github.com/${encodeURIComponent(user)}/lb-crt)`,
    "Accept": "application/json",
  };

  try {
    const nowRes = await fetch(
      `https://api.listenbrainz.org/1/user/${encodeURIComponent(user)}/playing-now`,
      { headers }
    );
    if (!nowRes.ok) {
      throw new Error(`HTTP ${nowRes.status}`);
    }
    const nowData = await nowRes.json();
    const playing = nowData?.payload?.listens?.[0]?.track_metadata;

    if (playing) {
      artist = playing.artist_name || "Nieznany wykonawca";
      track = playing.track_name || "Nieznany utwór";
      status = "NOW PLAYING";
    } else {
      const lastRes = await fetch(
        `https://api.listenbrainz.org/1/user/${encodeURIComponent(user)}/listens?count=1`,
        { headers }
      );
      if (!lastRes.ok) {
        throw new Error(`HTTP ${lastRes.status}`);
      }
      const lastData = await lastRes.json();
      const last = lastData?.payload?.listens?.[0]?.track_metadata;

      if (last) {
        artist = last.artist_name || "Nieznany wykonawca";
        track = last.track_name || "Nieznany utwór";
        status = "LAST PLAYED";
      }
    }
  } catch (e) {
    status = "ERROR";
    track = e?.message || "Nie udało się pobrać";
  }

  const esc = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safeTrack = esc(track).slice(0, 38);
  const safeArtist = esc(artist).slice(0, 42);

  const svg = `
  <svg width="420" height="86" viewBox="0 0 420 86" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="418" height="84" rx="4" fill="#090c09" stroke="#33ff66" stroke-width="1.5"/>
    <text x="16" y="24" fill="#33ff66" font-family="monospace" font-size="11" letter-spacing="1.5">● ${status} // ${esc(user)}</text>
    <text x="16" y="50" fill="#e8ffe8" font-family="monospace" font-size="16" font-weight="bold">${safeTrack}</text>
    <text x="16" y="70" fill="#77cc88" font-family="monospace" font-size="13">${safeArtist}</text>
  </svg>`;

  res.status(200).send(svg);
}
