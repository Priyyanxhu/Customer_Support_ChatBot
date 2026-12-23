const poller = require('../lib/poller');
const config = require('../lib/config');

(async () => {
  console.log(`[poll] Polling ${config.imap.user || '(IMAP user not set)'} mailbox "${config.imap.mailbox}"...`);
  try {
    const result = await poller.runPollOnce();
    const { results, ...summary } = result;
    console.log(JSON.stringify(summary, null, 2));
    for (const item of results || []) {
      if (item.error) console.error(`[poll] Message error: ${item.error}`);
    }
  } catch (err) {
    console.error(`[poll] Failed: ${err.message}`);
    process.exitCode = 1;
  }
})();
