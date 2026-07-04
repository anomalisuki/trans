import express from 'express';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3000;

// Target tetap (bisa diubah kalau mau lebih fleksibel)
const TARGET = 'https://20.detik.com/watch/livestreaming-transtv';

app.get('/', async (req, res) => {
  try {
    const r = await fetch(TARGET, {
      headers: {
        'User-Agent':
          req.headers['user-agent'] ||
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
        'Accept-Language': req.headers['accept-language'] || 'id-ID,id;q=0.9',
      },
    });

    if (!r.ok) {
      return res.status(r.status).send('Error dari target');
    }

    const headers = new Headers(r.headers);

    // Hapus header yang memblokir iframe
    headers.delete('x-frame-options');
    headers.delete('content-security-policy');

    // Izinkan framing dari mana saja (untuk testing). 
    // Untuk produksi, batasi hanya domain Anda.
    res.set('x-frame-options', 'ALLOW-FROM *');

    // Set header penting lainnya
    res.set('content-type', 'text/html; charset=utf-8');

    const html = await r.text();

    // (Opsional) di sini Anda bisa rewrite URL tertentu jika perlu
    // contoh sederhana: tidak melakukan rewrite apapun agar ringan

    res.send(html);
  } catch (e) {
    console.error(e);
    res.status(500).send('Proxy error');
  }
});

app.listen(PORT, () => {
  console.log(`Proxy running on port ${PORT}`);
});
