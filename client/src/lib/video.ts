const ID = /^[\w-]+$/;
const VK_HOSTS = ['vk.com', 'vk.ru', 'vkvideo.ru'];

function getVkEmbedUrl(url: URL): string | null {
  // готовая ссылка на плеер: video_ext.php?oid=...&id=...&hash=...
  if (url.pathname === '/video_ext.php') {
    const oid = url.searchParams.get('oid');
    const id = url.searchParams.get('id');
    const hash = url.searchParams.get('hash');
    const hd = url.searchParams.get('hd');
    if (!oid || !id || !ID.test(oid) || !ID.test(id)) return null;

    const params = new URLSearchParams({ oid, id });
    if (hash && ID.test(hash)) params.set('hash', hash);
    if (hd && ID.test(hd)) params.set('hd', hd);

    return `https://vk.ru/video_ext.php?${params}`;
  }

  // обычная ссылка на страницу видео: /video-123_456
  const m = url.pathname.match(/video(-?\d+)_(\d+)/);
  return m ? `https://vk.ru/video_ext.php?oid=${m[1]}&id=${m[2]}` : null;
}

/** Собираем embed-ссылку сами. Если формат не распознан, вернём null. */
export function getVideoEmbedUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www|m)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    const id = parts[0];
    return id && ID.test(id) ? `https://www.youtube.com/embed/${id}` : null;
  }

  if (host === 'youtube.com') {
    const id = url.searchParams.get('v') ?? (['embed', 'shorts'].includes(parts[0]) ? parts[1] : null);
    return id && ID.test(id) ? `https://www.youtube.com/embed/${id}` : null;
  }

  if (host === 'rutube.ru') {
    const i = parts.indexOf('video');
    const id = i === -1 ? null : parts[i + 1];
    return id && ID.test(id) ? `https://rutube.ru/play/embed/${id}` : null;
  }

  if (VK_HOSTS.includes(host)) return getVkEmbedUrl(url);

  return null;
}
