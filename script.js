const N8N_WEBHOOK_URL = 'https://bulletwolf.app.n8n.cloud/webhook-test/ForPanya';

let isSending = false;

async function sendReply() {
  if (isSending) return;

  const input = document.getElementById('replyInput');
  const saved = document.getElementById('replySaved');
  const button = document.querySelector('button[onclick*="sendReply"], #sendReplyBtn');
  const message = input ? input.value.trim() : '';

  if (!message) {
    if (saved) saved.innerText = 'ลองพิมพ์ข้อความสั้นๆ ก่อนนะ 💌';
    return;
  }

  isSending = true;
  if (button) button.disabled = true;
  if (saved) saved.innerText = 'กำลังส่งคำตอบ...';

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

    const responseText = await res.text();
    if (!res.ok) {
      throw new Error(`Webhook failed (${res.status}): ${responseText}`);
    }

    if (saved) saved.innerText = `ส่งคำตอบเรียบร้อยแล้ว: "${message}" 💖`;
    if (input) input.value = '';
  } catch (err) {
    if (saved) {
      saved.innerText = `ส่งไม่สำเร็จ (${err.message}) ตรวจ Test URL / Active / CORS ของ n8n อีกทีนะ`;
    }
    console.error('sendReply error:', err);
  } finally {
    isSending = false;
    if (button) button.disabled = false;
  }
}
