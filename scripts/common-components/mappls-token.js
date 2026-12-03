let cached = null;

export default function getMapToken(url) {
  const isLocal = window.location.hostname === 'localhost';

  if (!cached) {
    cached = fetch(url, {
      credentials: isLocal ? 'include' : 'same-origin',
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!data.token) throw new Error('No token in the response');
        return data.token;
      })
      .catch((err) => {
        cached = null;
        throw err;
      });
  }

  return cached;
}
