import 'dotenv/config';
import { Telegraf } from 'telegraf';
import { newSecret, score } from './game.js';
import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

const sessions = new Map();

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('Falta BOT_TOKEN en .env');
  process.exit(1);
}

const bot = new Telegraf(token);

const helpText =
  '🎯 Mastermind (6 dígitos)\n' +
  'Comandos:\n' +
  '• /new — iniciar nueva partida\n' +
  '• /guess 123456 — intentar con 6 dígitos\n' +
  '• /status — ver progreso\n' +
  '• /help — ayuda\n\n' +
  'Reglas: negros = dígitos correctos en posición correcta; blancos = dígitos correctos en posición incorrecta.';

bot.start(async (ctx) => {
  await ctx.reply('¡Bienvenid@! 👋\n' + helpText);
});

bot.help(async (ctx) => ctx.reply(helpText));

bot.command('new', async (ctx) => {
  const cid = String(ctx.chat.id);
  const secret = newSecret(6);
  sessions.set(cid, { secret, attempts: [] });
  await ctx.reply('🆕 Nueva partida creada. Envía /guess 123456 (6 dígitos). ¡Suerte!');
});

bot.command('status', async (ctx) => {
  const cid = String(ctx.chat.id);
  const ses = sessions.get(cid);
  if (!ses) return ctx.reply('No hay partida activa. Usa /new para comenzar.');
  const tries = ses.attempts.length;
  await ctx.reply(`📊 Intentos: ${tries}. Sigue con /guess 123456.`);
});

bot.hears(/^\/guess(\s+)?(\d{6})$/, async (ctx) => {
  const cid = String(ctx.chat.id);
  const ses = sessions.get(cid);
  if (!ses) return ctx.reply('No hay partida activa. Usa /new.');

  const guess = ctx.match[2];
  const { blacks, whites } = score(guess, ses.secret);

  ses.attempts.push({ guess, blacks, whites, ts: Date.now() });

  if (blacks === 6) {
    const turns = ses.attempts.length;
    sessions.delete(cid);
    return ctx.reply(`🎉 ¡Adivinaste! Código: ${guess}. Te tomó ${turns} turnos. Usa /new para jugar otra vez.`);
  }

  return ctx.reply(`➡️ Resultado: ${blacks} negros, ${whites} blancos. (Intentos: ${ses.attempts.length})`);
});

bot.hears(/^\/guess\b/i, async (ctx) => {
  await ctx.reply('Formato inválido. Usa: /guess 123456 (exactamente 6 dígitos).');
});

bot.launch().then(() => {
  console.log('🤖 Bot Mastermind iniciado por polling…');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
