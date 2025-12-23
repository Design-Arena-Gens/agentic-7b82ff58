import { NextRequest, NextResponse } from 'next/server';
import { Telegraf } from 'telegraf';
import { schedulePost, listScheduledPosts, cancelScheduledPost } from '@/lib/scheduler';
import { generateAIContent } from '@/lib/ai';

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN!);

// Store user states for conversation flow
const userStates = new Map<number, { action?: string; topic?: string; time?: string }>();

bot.command('start', (ctx) => {
  ctx.reply(
    '🤖 Welcome to AI Scheduler Bot!\n\n' +
    'Commands:\n' +
    '/schedule - Schedule a new AI-generated post\n' +
    '/list - View scheduled posts\n' +
    '/cancel - Cancel a scheduled post\n' +
    '/help - Show this help message'
  );
});

bot.command('help', (ctx) => {
  ctx.reply(
    '📝 How to use:\n\n' +
    '1. /schedule - Start scheduling a post\n' +
    '2. Enter a topic for AI to write about\n' +
    '3. Specify when to post (e.g., "in 1 hour", "2024-12-25 10:00")\n' +
    '4. AI will generate and schedule the post\n\n' +
    'Other commands:\n' +
    '/list - See all scheduled posts\n' +
    '/cancel - Cancel a scheduled post'
  );
});

bot.command('schedule', (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  userStates.set(userId, { action: 'awaiting_topic' });
  ctx.reply('What topic should I write about? 📝');
});

bot.command('list', async (ctx) => {
  const posts = listScheduledPosts();

  if (posts.length === 0) {
    ctx.reply('No scheduled posts. Use /schedule to create one!');
    return;
  }

  const list = posts.map((p, i) =>
    `${i + 1}. ID: ${p.id}\n   Topic: ${p.topic}\n   Time: ${new Date(p.scheduledTime).toLocaleString()}\n`
  ).join('\n');

  ctx.reply('📅 Scheduled Posts:\n\n' + list);
});

bot.command('cancel', async (ctx) => {
  const posts = listScheduledPosts();

  if (posts.length === 0) {
    ctx.reply('No scheduled posts to cancel.');
    return;
  }

  const userId = ctx.from?.id;
  if (!userId) return;

  userStates.set(userId, { action: 'awaiting_cancel_id' });

  const list = posts.map((p, i) =>
    `${i + 1}. ID: ${p.id} - ${p.topic} at ${new Date(p.scheduledTime).toLocaleString()}`
  ).join('\n');

  ctx.reply('Enter the ID of the post to cancel:\n\n' + list);
});

bot.on('text', async (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const state = userStates.get(userId);
  const text = ctx.message.text;

  if (!state || !state.action) {
    ctx.reply('Use /schedule to start scheduling a post, or /help for more info.');
    return;
  }

  if (state.action === 'awaiting_topic') {
    state.topic = text;
    state.action = 'awaiting_time';
    userStates.set(userId, state);
    ctx.reply(
      'When should I post this? 📅\n\n' +
      'Examples:\n' +
      '- "in 5 minutes"\n' +
      '- "in 2 hours"\n' +
      '- "2024-12-25 10:00"\n' +
      '- "tomorrow at 9am"'
    );
  } else if (state.action === 'awaiting_time') {
    const topic = state.topic!;
    const scheduledTime = parseTimeInput(text);

    if (!scheduledTime || scheduledTime <= Date.now()) {
      ctx.reply('Invalid time format or time is in the past. Please try again.');
      return;
    }

    ctx.reply('🤖 Generating AI content...');

    try {
      const content = await generateAIContent(topic);
      const channelId = process.env.TELEGRAM_CHANNEL_ID!;

      schedulePost({
        content,
        topic,
        scheduledTime,
        channelId,
        bot
      });

      ctx.reply(
        `✅ Post scheduled!\n\n` +
        `Topic: ${topic}\n` +
        `Time: ${new Date(scheduledTime).toLocaleString()}\n\n` +
        `Preview:\n${content.substring(0, 200)}${content.length > 200 ? '...' : ''}`
      );

      userStates.delete(userId);
    } catch (error) {
      ctx.reply('❌ Error generating content. Please try again.');
      userStates.delete(userId);
    }
  } else if (state.action === 'awaiting_cancel_id') {
    const success = cancelScheduledPost(text);
    if (success) {
      ctx.reply('✅ Post cancelled successfully!');
    } else {
      ctx.reply('❌ Post ID not found.');
    }
    userStates.delete(userId);
  }
});

function parseTimeInput(input: string): number | null {
  const now = Date.now();

  // Handle "in X minutes/hours/days"
  const relativeMatch = input.match(/in (\d+)\s*(minute|minutes|min|hour|hours|h|day|days|d)/i);
  if (relativeMatch) {
    const amount = parseInt(relativeMatch[1]);
    const unit = relativeMatch[2].toLowerCase();

    if (unit.startsWith('min')) {
      return now + amount * 60 * 1000;
    } else if (unit.startsWith('h')) {
      return now + amount * 60 * 60 * 1000;
    } else if (unit.startsWith('d')) {
      return now + amount * 24 * 60 * 60 * 1000;
    }
  }

  // Handle "tomorrow at Xam/pm"
  if (input.toLowerCase().includes('tomorrow')) {
    const timeMatch = input.match(/(\d+)\s*(am|pm)/i);
    if (timeMatch) {
      const hour = parseInt(timeMatch[1]) + (timeMatch[2].toLowerCase() === 'pm' && parseInt(timeMatch[1]) !== 12 ? 12 : 0);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(hour, 0, 0, 0);
      return tomorrow.getTime();
    }
  }

  // Handle ISO date or standard date formats
  try {
    const date = new Date(input);
    if (!isNaN(date.getTime())) {
      return date.getTime();
    }
  } catch (e) {
    // ignore
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await bot.handleUpdate(body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
