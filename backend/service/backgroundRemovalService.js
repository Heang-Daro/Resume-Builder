const REMOVE_BG_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';

export const isBackgroundRemovalConfigured = () =>
  Boolean(process.env.REMOVE_BG_API_KEY && process.env.REMOVE_BG_API_KEY.trim());

/**
 * Calls remove.bg to strip the background from a portrait photo URL and returns
 * a PNG data URL suitable for embedding directly in the Resume PDF renderer.
 * Returns null if not configured or if the external API fails (best-effort).
 */
export const removeImageBackgroundFromUrl = async (imageUrl) => {
  const apiKey = process.env.REMOVE_BG_API_KEY?.trim();
  if (!apiKey || !imageUrl) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const form = new FormData();
    form.append('image_url', imageUrl);
    form.append('size', 'auto');
    form.append('format', 'png');

    const response = await fetch(REMOVE_BG_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'X-Api-Key': apiKey,
      },
      body: form,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[RemoveBG] API failed (${response.status}): ${errText.slice(0, 200)}`);
      return null;
    }

    const arrayBuf = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuf).toString('base64');
    return `data:image/png;base64,${base64}`;
  } catch (err) {
    console.warn('[RemoveBG] Request error:', err.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
};
