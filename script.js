
const N8N_WEBHOOK_URL =
  'https://bulletwolf.app.n8n.cloud/webhook/ForPanya';

async function sendReply() {
  const input = document.getElementById('replyInput');
  const saved = document.getElementById('replySaved');
  const message = input.value.trim();

  if (!message) {
    saved.innerText = 'ลองพิมพ์ข้อความก่อนนะ 💌';
    return;
  }

  saved.innerText = 'กำลังส่งข้อความ...';

  try {
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        event: 'reply_sent',
        accepted: true,
        message: message,
        sentAt: new Date().toISOString()
      })
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    saved.innerText = 'ส่งข้อความสำเร็จแล้ว 💖';
    input.value = '';

  } catch (error) {
    console.error('Webhook Error:', error);
    saved.innerText = 'ส่งไม่สำเร็จ กรุณาลองอีกครั้ง';
  }
}
