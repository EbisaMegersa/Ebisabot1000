import { Bot, Context } from 'grammy';
import db from './db.js';

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.warn('TELEGRAM_BOT_TOKEN is not set. Bot will not start.');
}

const bot = new Bot(token || 'dummy_token');

bot.command('start', async (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const username = ctx.from?.username || '';
  const fullName = ctx.from?.first_name + (ctx.from?.last_name ? ' ' + ctx.from?.last_name : '');
  
  // Extract referral code if exists
  const refCode = ctx.match; // The text after /start
  let referredBy = null;

  if (refCode && refCode.startsWith('REF')) {
    const referrerId = parseInt(refCode.replace('REF', ''));
    if (!isNaN(referrerId) && referrerId !== userId) {
      referredBy = referrerId;
    }
  }

  // Check if user already exists
  const existingUser = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);

  if (!existingUser) {
    // New user registration
    db.prepare('INSERT INTO users (id, username, full_name, referred_by) VALUES (?, ?, ?, ?)').run(
      userId,
      username,
      fullName,
      referredBy
    );

    // If referred, reward the referrer
    if (referredBy) {
      const referrer = db.prepare('SELECT id FROM users WHERE id = ?').get(referredBy);
      if (referrer) {
        db.prepare('UPDATE users SET balance = balance + 1.0, referrals = referrals + 1 WHERE id = ?').run(referredBy);
        db.prepare('INSERT INTO earnings_history (user_id, amount, type) VALUES (?, ?, ?)').run(referredBy, 1.0, 'referral');
        
        // Notify referrer
        try {
          await ctx.api.sendMessage(referredBy, `🎉 You got a new referral! $1.00 has been added to your balance.`);
        } catch (e) {
          console.error('Failed to notify referrer', e);
        }
      }
    }
  }

  const welcomeMessage = `
👋 Welcome to *Ebisatskos*!
Earn money by watching video ads and inviting friends.

💰 *Start Earning Now:*
Click the button below to open the app!
  `;

  const webAppUrl = process.env.APP_URL || '';

  await ctx.reply(welcomeMessage, {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🚀 Open Mini App', web_app: { url: webAppUrl } }],
        [{ text: '👥 Invite Friends', switch_inline_query: `Join me on Ebisatskos and earn money! t.me/Taskebisabot?start=REF${userId}` }]
      ]
    }
  });
});

export { bot };
