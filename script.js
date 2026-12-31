const N8N_WEBHOOK_URL = 'https://bulletwolf.app.n8n.cloud/webhook/9acc7fc4-f6da-4908-a2d2-4e3fa1d994ed';

async function sendReply() {
  const input = document.getElementById('replyInput');
  const saved = document.getElementById('replySaved');
  const message = input.value.trim();

  if (!message) {
    saved.innerText = 'ลองพิมพ์ข้อความสั้นๆ ก่อนนะ 💌';
    return;
  }

  saved.innerText = 'กำลังส่งคำตอบ...';

  try {
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accepted: true,
        message,
        sentAt: new Date().toISOString()
      })
    });

    if (!res.ok) throw new Error('Webhook failed');

    saved.innerText = `ส่งคำตอบเรียบร้อยแล้ว: "${message}" 💖`;
    input.value = '';
  } catch (err) {
    saved.innerText = 'ส่งไม่สำเร็จ ตรวจ URL หรือ CORS ของ n8n อีกทีนะ';
    console.error(err);
  }
}
