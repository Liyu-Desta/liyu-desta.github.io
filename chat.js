// The "Ask about Liyu" chat. The visitor's own AI account answers, through AI Connect by TensorPass.
// The AI has one tool, read_portfolio, which reads this page. Change index.html and the answers change too.

// The AI always gets the whole page. With one part at a time it missed ERLuck when asked about websites.
const PARTS = {
  about_and_experience: ['.hero__side', '#about'],
  own_projects: ['#work'],
  made_by_a_team_or_as_an_internship_task: ['.more'],
  certificates: ['.certs'],
  contact: ['#contact'],
};

const tidy = (text) => text.replace(/\s+/g, ' ').trim();

// One part of the page as a list: the words of each heading, paragraph or list item, with its links and email address.
// Each link stands in a field of its own, because the chat blocks an answer whose link came from inside plain text.
function read(part) {
  const items = [];
  for (const block of part.querySelectorAll('h2, h3, p, li, dl > div, .buttons a, a.mail')) {
    if (block.matches('p') && block.closest('li')) continue;
    const card = block.querySelector(':scope > a');
    const pieces = [...(block.matches('li') && card ? card : block).children].map((child) => tidy(child.textContent));
    const text = block.matches('li, div') ? pieces.filter(Boolean).join(' | ') : tidy(block.textContent);
    const links = (block.matches('a') ? [block] : [...block.querySelectorAll('a')]).map((link) => link.href);
    const email = links.find((link) => link.startsWith('mailto:'))?.slice('mailto:'.length);
    items.push(email ? { text: 'Email', email } : { text, ...(links.length && { links }) });
  }
  return items;
}

document.querySelector('aiconnect-chat').tools = {
  async listTools() {
    return [{
      name: 'read_portfolio',
      description: 'Read all of Liyu Desta’s portfolio: experience, skills, projects, certificates and contact. '
        + 'Call it once before answering any question about Liyu, about hiring Liyu, or about a job Liyu might do.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
    }];
  },
  async callTool(name) {
    if (name !== 'read_portfolio') throw new Error(`Unknown tool ${name}`);
    const portfolio = {};
    for (const [title, parts] of Object.entries(PARTS)) {
      portfolio[title] = parts.flatMap((part) => read(document.querySelector(part)));
    }
    return JSON.stringify(portfolio);
  },
};
