export default async function handler(req, res) {
  const gasUrl = process.env.SON_GAS_URL;
  const folderId = process.env.SON_FOLDER_ID || '';

  if (!gasUrl) {
    return res.status(500).json({
      ok: false,
      message: 'Chưa cấu hình biến môi trường SON_GAS_URL trên Vercel.'
    });
  }

  try {
    // Tải toàn bộ dữ liệu từ Google Sheet về web
    if (req.method === 'GET') {
      const response = await fetch(gasUrl, { method: 'GET', redirect: 'follow' });
      const data = await response.json();
      return res.status(200).json(data);
    }

    // Gửi dữ liệu mới hoặc yêu cầu tạo file điểm danh riêng sang Google Sheet
    if (req.method === 'POST') {
      let body = req.body;
      if (!body) {
        const buffers = [];
        for await (const chunk of req) buffers.push(chunk);
        const raw = Buffer.concat(buffers).toString('utf8');
        body = raw ? JSON.parse(raw) : {};
      } else if (typeof body === 'string') {
        body = JSON.parse(body);
      }

      if (body.action === 'createClassSheet' && !body.folderId) {
        body.folderId = folderId;
      }

      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        redirect: 'follow'
      });

      const data = await response.json();
      return res.status(200).json(data);
    }

    return res.status(405).json({ ok: false, message: 'Method Not Allowed' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: 'Lỗi kết nối Google Sheet: ' + (err && err.message ? err.message : String(err))
    });
  }
}
