import { QuizResult, TelegramConfig, TelegramNotificationLog } from '../types';

export const TELEGRAM_CONFIG: TelegramConfig = {
  botToken: '9208108134:AAHJPHTDzhctEQ-r6PiRgjCokCcVyjwse80',
  adminChatIds: ['7904824142', '7072212883'],
};

function getPerformanceLabel(percentage: number): string {
  if (percentage >= 90) return 'a’lo! 🌟';
  if (percentage >= 75) return 'yaxshi! 👍';
  if (percentage >= 50) return 'qoniqarli 💪';
  return 'qo‘shimcha mashq kerak 📚';
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function formatStudentResultForTelegram(result: QuizResult): string {
  const modeLabel =
    result.mode === 'game'
      ? `Interaktiv o‘yin (${result.gameName || 'O‘yin'})`
      : 'Test sinovi';

  const recommendation =
    result.weakTopics.length > 0
      ? `Tavsiya: ${result.weakTopics.join(', ')} mavzularini yana bir bor takrorlash.`
      : 'Tavsiya: Keyingi murakkabroq bosqichga o‘tish mumkin!';

  const dateStr = new Date(result.completedAt).toLocaleString('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return [
    '🎓 <b>BILIMKIDS — YANGI NATIJA</b>',
    '',
    `👤 <b>O‘quvchi:</b> ${escapeHtml(result.studentName)} (${result.grade}-sinf)`,
    `📌 <b>Turi:</b> ${escapeHtml(modeLabel)}`,
    `📚 <b>Fan:</b> ${escapeHtml(result.subjectName)}`,
    `📝 <b>Nomi:</b> ${escapeHtml(result.quizTitle)}`,
    '',
    `✅ <b>To‘g‘ri javoblar:</b> ${result.correctCount}/${result.totalQuestions}`,
    `⭐ <b>Ball:</b> ${result.score}/${result.maxScore}`,
    `📊 <b>Natija:</b> ${result.percentage}%`,
    `⏱ <b>Sarflangan vaqt:</b> ${result.durationSec} soniya`,
    `🏅 <b>O‘zlashtirish:</b> ${getPerformanceLabel(result.percentage)}`,
    '',
    `💡 ${escapeHtml(recommendation)}`,
    `🕒 ${dateStr}`,
  ].join('\n');
}

export async function sendTelegramText(
  botToken: string,
  chatId: string,
  htmlText: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.description || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Tarmoq xatosi' };
  }
}

export async function dispatchResultToAdmins(
  existingLogs: TelegramNotificationLog[],
  result: QuizResult
): Promise<TelegramNotificationLog[]> {
  const htmlText = formatStudentResultForTelegram(result);
  const newLogs: TelegramNotificationLog[] = [];

  for (const chatId of TELEGRAM_CONFIG.adminChatIds) {
    const dedupeKey = `result:${result.id}:${chatId}`;
    if (existingLogs.some((l) => l.dedupeKey === dedupeKey && l.status === 'sent')) {
      continue;
    }

    const res = await sendTelegramText(TELEGRAM_CONFIG.botToken, chatId, htmlText);
    const now = new Date().toISOString();
    newLogs.push({
      id: `tg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dedupeKey,
      chatId,
      message: htmlText,
      status: res.ok ? 'sent' : 'pending',
      error: res.error,
      createdAt: now,
      sentAt: res.ok ? now : undefined,
    });
  }

  return newLogs;
}
