export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method Not Allowed' });
  }

  try {
    let body = req.body;

    // Tự động đọc stream hoặc parse chuỗi nếu Vercel chưa parse sẵn JSON
    if (!body) {
      const buffers = [];
      for await (const chunk of req) {
        buffers.push(chunk);
      }
      const raw = Buffer.concat(buffers).toString('utf8');
      body = raw ? JSON.parse(raw) : {};
    } else if (typeof body === 'string') {
      body = JSON.parse(body);
    }

    const password = body && body.password ? String(body.password) : '';
    const envPassword = process.env.ADMIN_PASSWORD;

    if (!envPassword) {
      return res.status(500).json({
        ok: false,
        message: 'Biến môi trường ADMIN_PASSWORD chưa được kích hoạt trên Vercel Production.'
      });
    }

    if (password && password === envPassword) {
      return res.status(200).json({ ok: true });
    }

    return res.status(401).json({ ok: false, message: 'Mật khẩu quản trị không chính xác.' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: 'Lỗi xử lý API: ' + (err && err.message ? err.message : String(err))
    });
  }
}
