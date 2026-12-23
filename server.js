const config = require('./lib/config');
const { createApp } = require('./lib/app');
const { startPoller, stopPoller } = require('./lib/poller');

async function startServer(port = config.port) {
  const app = createApp();
  const server = await new Promise((resolve, reject) => {
    const instance = app.listen(port, () => resolve(instance));
    instance.on('error', reject);
  });
  const actualPort = server.address().port;
  console.log(`OmniFlow AI running at http://localhost:${actualPort}`);
  console.log(`Email automation: business=${config.business.email} | SMTP=${config.smtpConfigured ? 'configured' : 'not configured'} | IMAP=${config.imapConfigured ? 'configured' : 'not configured'} | dryRun=${config.automation.dryRun || !config.smtpConfigured} | autoSend=${config.automation.autoSend}`);
  if (config.imap.pollEnabled) startPoller();
  return server;
}

if (require.main === module) {
  startServer().then((server) => {
    const shutdown = async (signal) => {
      console.log(`\n[server] ${signal} received, shutting down...`);
      stopPoller();
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 5000).unref();
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  }).catch((err) => {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  });
}

module.exports = { startServer, createApp };
