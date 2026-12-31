// เปลี่ยน URL ด้านล่างเป็น Webhook URL ของ n8n (ทั้ง Test หรือ Production)
const N8N_WEBHOOK_URL = 'https://bulletwolf.app.n8n.cloud/webhook/ForPanya';

// เก็บสถิติฝั่ง client เผื่อส่งแนบไปด้วยตอนกดตกลงหรือส่งข้อความ
const sessionMeta = {
  recipient: 'ปั้นหยา',
  openedAt: null,
  acceptedAt: null,
  noAttempts: 0
};

/**
 * ส่ง payload ไปยัง n8n Webhook
 * @param {string} eventType - ชื่อเหตุการณ์ เช่น 'opened', 'accepted', 'reply_sent'
 * @param {object} extraData - ข้อมูลเพิ่มเติม
 */
async function postToN8n(eventType, extraData = {}) {
  const payload = {
    event: eventType,
    recipient: sessionMeta.recipient,
    timestamp: new Date().toISOString(),
    pageUrl: window.location.href,
    userAgent: navigator.userAgent,
    noAttempts: sessionMeta.noAttempts,
    ...extraData
  };

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json().catch(() => ({ ok: true }));
  } catch (err) {
    // Fallback กรณีเปิดผ่าน file:// หรือติด CORS บางเคส (ข้อมูลยังถูกส่งออกไปแบบ fire-and-forget ได้)
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(N8N_WEBHOOK_URL, blob);
    }
    console.warn('n8n webhook error:', err);
    return null;
  }
}

// Hook ฟังก์ชันเดิมใน Index.html แบบไม่พังของเดิม
document.addEventListener('DOMContentLoaded', () => {
  const origNextStep = window.nextStep;
  if (typeof origNextStep === 'function') {
    window.nextStep = function (step) {
      origNextStep(step);
      if (step === 2 && !sessionMeta.openedAt) {
        sessionMeta.openedAt = new Date().toISOString();
        postToN8n('letter_opened', { openedAt: sessionMeta.openedAt });
      }
    };
  }

  const origMoveNoBtn = window.moveNoBtn;
  if (typeof origMoveNoBtn === 'function') {
    window.moveNoBtn = function () {
      origMoveNoBtn();
      sessionMeta.noAttempts = typeof window.noCount === 'number'
        ? window.noCount
        : sessionMeta.noAttempts + 1;
    };
  }

  const origAcceptLove = window.acceptLove;
  if (typeof origAcceptLove === 'function') {
    window.acceptLove = function () {
      origAcceptLove();
      sessionMeta.acceptedAt = new Date().toISOString();
      postToN8n('accepted_love', {
        answer: 'ตกลง',
        acceptedAt: sessionMeta.acceptedAt
      });
    };
  }

  const origSendReply = window.sendReply;
  if (typeof origSendReply === 'function') {
    window.sendReply = async function () {
      const input = document.getElementById('replyInput');
      const saved = document.getElementById('replySaved');
      const message = input ? input.value.trim() : '';

      if (!message) return;

      if (saved) {
        saved.innerText = 'กำลังส่งข้อความ... 💌';
      }

      const result = await postToN8n('reply_sent', {
        answer: 'ตกลง',
        replyMessage: message,
        acceptedAt: sessionMeta.acceptedAt
      });

      if (typeof origSendReply === 'function') {
        origSendReply();
      }

      if (saved) {
        saved.innerText = result
          ? `ส่งข้อความถึงเค้าแล้ว: "${message}" 💌`
          : `บันทึกไว้แล้ว (รอเชื่อมต่อ n8n): "${message}" 💌`;
      }
    };
  }
});
