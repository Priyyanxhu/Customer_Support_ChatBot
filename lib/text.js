const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'than', 'so', 'of', 'to',
  'in', 'on', 'for', 'with', 'at', 'by', 'from', 'as', 'is', 'are', 'was',
  'were', 'be', 'been', 'being', 'am', 'do', 'does', 'did', 'have', 'has',
  'had', 'having', 'i', 'me', 'my', 'mine', 'we', 'our', 'ours', 'us', 'you',
  'your', 'yours', 'it', 'its', 'this', 'that', 'these', 'those', 'please',
  'hi', 'hello', 'hey', 'dear', 'regards', 'best', 'kindly', 'would', 'could',
  'should', 'can', 'will', 'just', 'also', 'about', 'into', 'over', 'after',
  'before', 'up', 'out', 'very', 'really', 'some', 'any', 'all', 'more', 'most',
  'there', 'here', 'what', 'when', 'where', 'who', 'which', 'how', 'why', 'am',
  'im', 'ive', 'id', 'll', 're', 've', 'd', 's', 't', 'weve', 'were'
]);

function normalizeWhitespace(text) {
  return String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

function cleanupForTokens(text) {
  return String(text || '')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi, ' ')
    .replace(/[^a-zA-Z0-9@#._%+-]+/g, ' ')
    .toLowerCase();
}

function rawWords(text) {
  return cleanupForTokens(text)
    .split(/\s+/)
    .map((word) => word.replace(/^[._#@-]+|[._#@-]+$/g, ''))
    .filter((word) => word.length >= 2);
}

function tokenizeField(text) {
  const words = rawWords(text).filter((word) => !STOPWORDS.has(word));
  const tokens = words.slice();
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]}_${words[i + 1]}`);
  }
  return tokens;
}

function tokenizeEmail({ subject, body }) {
  const subjectTokens = tokenizeField(subject || '');
  const bodyTokens = tokenizeField(body || '');
  return [...subjectTokens, ...subjectTokens, ...bodyTokens];
}

function parseAddress(input) {
  const value = String(input || '').trim();
  if (!value) return { name: '', email: '' };
  const angle = value.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  let name = '';
  let email = '';
  if (angle) {
    name = angle[1].trim();
    email = angle[2].trim();
  } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    email = value;
  } else {
    name = value;
  }
  if (!name && email) {
    const local = email.split('@')[0];
    name = local.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return { name, email: email.toLowerCase() };
}

function firstName(name) {
  const cleaned = String(name || '')
    .replace(/["']/g, '')
    .replace(/^(dr|mr|mrs|ms|miss|prof|sir|madam)\.?\s+/i, '')
    .trim();
  if (!cleaned) return '';
  return cleaned.split(/\s+/)[0].replace(/[^A-Za-z'-]/g, '');
}

function stripQuotedText(body) {
  const text = String(body || '');
  if (!text.trim()) return '';
  const patterns = [
    /\n\s*On .{5,250} wrote:\s*\n/i,
    /\n\s*-{2,}\s*Original Message\s*-{2,}/i,
    /\n\s*From:\s.+?\n\s*(?:Sent|Date):/i,
    /\n\s*_{5,}\s*\n\s*From:/i,
    /\n\s*From:\s.+?<[^>]+>\s*\n/i
  ];
  let cutIndex = text.length;
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match.index > 0) cutIndex = Math.min(cutIndex, match.index);
  }
  let result = text.slice(0, cutIndex);
  result = result
    .split('\n')
    .filter((line) => !/^\s*>/.test(line))
    .join('\n')
    .trim();
  return result || text.trim();
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = {
  STOPWORDS,
  normalizeWhitespace,
  tokenizeField,
  tokenizeEmail,
  parseAddress,
  firstName,
  stripQuotedText,
  escapeHtml,
  sleep
};
