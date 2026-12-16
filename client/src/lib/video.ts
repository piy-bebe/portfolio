const ID = /^[\w-]+$/;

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

  if (host === 'vk.com' || host === 'vkvideo.ru') {
    const m = url.pathname.match(/video(-?\d+)_(\d+)/);
    return m ? `https://vk.com/video_ext.php?oid=${m[1]}&id=${m[2]}` : null;
  }

  return null;
}
