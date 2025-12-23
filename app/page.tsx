export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              🤖 Telegram AI Scheduler Bot
            </h1>
            <p className="text-gray-600">
              Schedule AI-generated posts to your Telegram channel
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">
                🚀 Setup Instructions
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Create a bot with <a href="https://t.me/BotFather" className="text-blue-600 hover:underline" target="_blank">@BotFather</a> on Telegram</li>
                <li>Get your bot token and add it to <code className="bg-gray-200 px-2 py-1 rounded">TELEGRAM_BOT_TOKEN</code></li>
                <li>Get your channel ID (forward a message from your channel to <a href="https://t.me/userinfobot" className="text-blue-600 hover:underline" target="_blank">@userinfobot</a>)</li>
                <li>Add channel ID to <code className="bg-gray-200 px-2 py-1 rounded">TELEGRAM_CHANNEL_ID</code></li>
                <li>Make your bot an admin in your channel</li>
                <li>(Optional) Add <code className="bg-gray-200 px-2 py-1 rounded">ANTHROPIC_API_KEY</code> for AI content generation</li>
              </ol>
            </div>

            <div className="bg-green-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">
                💬 Bot Commands
              </h2>
              <ul className="space-y-2 text-gray-700">
                <li><code className="bg-gray-200 px-2 py-1 rounded">/start</code> - Start the bot</li>
                <li><code className="bg-gray-200 px-2 py-1 rounded">/schedule</code> - Schedule a new AI-generated post</li>
                <li><code className="bg-gray-200 px-2 py-1 rounded">/list</code> - View all scheduled posts</li>
                <li><code className="bg-gray-200 px-2 py-1 rounded">/cancel</code> - Cancel a scheduled post</li>
                <li><code className="bg-gray-200 px-2 py-1 rounded">/help</code> - Show help message</li>
              </ul>
            </div>

            <div className="bg-purple-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">
                ⚙️ Environment Variables
              </h2>
              <div className="space-y-2 text-sm text-gray-700 font-mono">
                <div>TELEGRAM_BOT_TOKEN=your_bot_token_here</div>
                <div>TELEGRAM_CHANNEL_ID=@your_channel_or_chat_id</div>
                <div>ANTHROPIC_API_KEY=your_api_key_here (optional)</div>
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-3">
                📝 How to Use
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Open your bot on Telegram</li>
                <li>Send <code className="bg-gray-200 px-2 py-1 rounded">/schedule</code></li>
                <li>Enter a topic (e.g., "Latest trends in AI")</li>
                <li>Specify when to post (e.g., "in 2 hours" or "2024-12-25 10:00")</li>
                <li>The bot will generate content and schedule the post!</li>
              </ol>
            </div>

            <div className="text-center pt-4">
              <p className="text-gray-600">
                Bot Status: <span className="text-green-600 font-semibold">Running</span>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Webhook endpoint: <code className="bg-gray-200 px-2 py-1 rounded">/api/webhook</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
