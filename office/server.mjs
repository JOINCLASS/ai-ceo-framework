// AI-CEO Framework Office Screen: a local state server for the 3D office (Node 18+, no dependencies).
//   Start:        node office/server.mjs          -> http://localhost:4317
//   Demo:         node office/server.mjs --demo   (or DEMO=1) animates fake events, no Claude needed
//   Other device: HOST=0.0.0.0 node office/server.mjs  (see README: token and trusted network only)
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { open, readFile, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 4317);
const HOST = process.env.HOST || '127.0.0.1';
const DEMO = process.argv.includes('--demo') || process.env.DEMO === '1';
const OFFICE_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(process.env.PROJECT_DIR || path.dirname(OFFICE_DIR));
const COMPANY_DIR = path.join(PROJECT_DIR, '.company');
const EVENTS_FILE = path.join(COMPANY_DIR, 'scripts/logs/events.jsonl');
const DONE_TO_IDLE_MS = 15000;
const LIVE_MAX = 150;
const MAX_BODY_BYTES = 1 << 20;

// ================= Access =================
// Pages on this machine need nothing. Other devices need a private-network address AND the token.
// The token is kept in office/.token (git-ignored) so it survives restarts; OFFICE_TOKEN overrides it.
const TOKEN_FILE = path.join(OFFICE_DIR, '.token');
const TOKEN = process.env.OFFICE_TOKEN || await readFile(TOKEN_FILE, 'utf8').then((s) => s.trim()).catch(async () => {
  const token = randomBytes(12).toString('hex');
  await writeFile(TOKEN_FILE, token + '\n', { mode: 0o600 });
  return token;
});
const plainIp = (ip) => String(ip || '').replace(/^::ffff:/, '');
const isPrivateIp = (ip) => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|^::1$/.test(plainIp(ip));
const tokenOk = (t) => typeof t === 'string' && t.length === TOKEN.length && timingSafeEqual(Buffer.from(t), Buffer.from(TOKEN));
function sameMachine(req) {
  const remote = plainIp(req.socket.remoteAddress), local = plainIp(req.socket.localAddress);
  return remote === local || remote === '127.0.0.1' || remote === '::1';
}
function allowed(req, url) {
  if (sameMachine(req)) return true;
  return isPrivateIp(req.socket.remoteAddress) && tokenOk(url.searchParams.get('token') ?? req.headers['x-office-token']);
}
function lanAddress() {
  const v4 = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal);
  return (v4.find((i) => isPrivateIp(i.address)) || v4[0])?.address || 'localhost';
}

// ================= Departments =================
// Desk ids match the framework's department ids (org/*.yaml) plus the Orchestrator and Support.
const DEPTS = ['orch', 'dev', 'sales', 'marketing', 'publishing', 'finance', 'legal', 'cs'];
// Agent name (.claude/agents/*.md `name`) -> desk. First match wins; anything else is the Orchestrator
// (hr-agent, morning-digest-agent, setup-wizard-agent, built-in agents). Sales comes before dev so
// biz-dev-agent sits with Sales. Edit this to match your own agents.
const DEPT_RULES = [
  ['sales', /sales|cso|biz-dev|consulting|proposal/i],
  ['publishing', /publish|book|kindle/i],
  ['marketing', /market|cmo|content|growth|seo|sns/i],
  ['dev', /dev|cto|architect|coder|review|engineer/i],
  ['finance', /financ|cfo|tax|account|invoice/i],
  ['legal', /legal|(^|[-_])clo($|[-_])|contract|compliance/i],
  ['cs', /(^|[-_])cs($|[-_])|support|customer/i],
];
function deptOf(name) {
  if (!name) return 'orch';
  if (DEPTS.includes(name)) return name;
  return (DEPT_RULES.find(([, re]) => re.test(name)) || ['orch'])[0];
}

// ================= State and live feed =================
const state = Object.fromEntries(DEPTS.map((id) => [id, { state: 'idle', task: '', ts: Date.now() }]));
const live = Object.fromEntries(DEPTS.map((id) => [id, []]));
const openLinks = [];   // delegations still running: { from, to, agent, task }
const linkHistory = []; // recent delegations and reports for the "Links" panel
const clients = new Set();
const timers = {};
const cut = (s, n = 80) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const broadcast = (msg) => { const data = `data: ${JSON.stringify(msg)}\n\n`; for (const res of clients) res.write(data); };

function set(id, st, task) {
  const desk = state[id];
  if (!desk) return;
  clearTimeout(timers[id]);
  desk.state = st;
  desk.ts = Date.now();
  if (task != null) desk.task = cut(task);
  else if (st === 'idle') desk.task = '';
  broadcast({ id, state: desk.state, task: desk.task });
  if (st === 'done') timers[id] = setTimeout(() => set(id, 'idle', ''), DONE_TO_IDLE_MS);
  console.log(new Date().toLocaleTimeString(), id.padEnd(10), st.padEnd(8), desk.task);
}

function liveLog(id, text, t = Date.now()) {
  if (!live[id] || !text) return;
  const entry = { t, text: cut(text, 200) };
  live[id].push(entry);
  if (live[id].length > LIVE_MAX) live[id].shift();
  broadcast({ live: { id, ...entry } });
}

const openLinkList = () => openLinks.map(({ from, to, task, agent }) => ({ from, to, task, agent }));
function emitLink(kind, from, to, task, agent = '') {
  const entry = { kind, from, to, task: cut(task, 60), agent, t: Date.now() };
  linkHistory.push(entry);
  if (linkHistory.length > 50) linkHistory.shift();
  broadcast({ link: { ...entry, open: openLinkList() } });
}

// ================= Claude Code hooks (POST /hook) =================
const TOOL_VERB = { Read: 'Read', Edit: 'Edit', MultiEdit: 'Edit', Write: 'Write', NotebookEdit: 'Edit notebook', Bash: 'Run',
  Grep: 'Search', Glob: 'Find files', WebSearch: 'Web search', WebFetch: 'Fetch', Skill: 'Skill', TodoWrite: 'Update todos' };
const shortPath = (p) => String(p).split(PROJECT_DIR + path.sep).join('');
function describeTool(name, input = {}) {
  const raw = String(name || 'tool'), mcp = raw.match(/^mcp__(.+?)__(.+)$/);
  if (raw === 'Bash' && input.description) return input.description;
  const verb = TOOL_VERB[raw] || (mcp ? `MCP ${mcp[1]}` : raw);
  const target = input.command ? shortPath(input.command).split('\n')[0]
    : input.file_path || input.notebook_path ? shortPath(input.file_path || input.notebook_path)
    : input.pattern || input.query || input.url || input.skill || (mcp ? mcp[2] : '');
  return target ? `${verb}: ${target}` : verb;
}

// agent_type is set inside a subagent and when a session runs with --agent (unattended runs)
function onHook(h) {
  const event = h.hook_event_name, input = h.tool_input || {}, who = deptOf(h.agent_type);
  const isDelegation = h.tool_name === 'Agent' || h.tool_name === 'Task';
  switch (event) {
    case 'UserPromptSubmit': {
      const prompt = String(h.prompt || '').trim(), isNotice = /^<[a-z-]+[ >]/i.test(prompt);
      set(who, 'working', isNotice ? 'Handling a notification' : prompt);
      liveLog(who, isNotice ? 'Notification received' : 'Prompt: ' + prompt);
      break;
    }
    case 'PreToolUse': {
      if (!isDelegation) break;
      const to = deptOf(input.subagent_type), task = input.description || input.prompt;
      set(to, 'working', task);
      openLinks.push({ from: who, to, agent: input.subagent_type || '', task: cut(task, 60) });
      emitLink('request', who, to, task, input.subagent_type);
      liveLog(who, `Delegated to ${input.subagent_type || 'subagent'}: ${task}`);
      if (to !== who) liveLog(to, `Received from ${who}: ${task}`);
      break;
    }
    case 'PostToolUse':
      if (state[who].state !== 'working') set(who, 'working', describeTool(h.tool_name, input));
      if (!isDelegation) liveLog(who, describeTool(h.tool_name, input));
      break;
    case 'SubagentStart':
      if (state[who].state !== 'working') set(who, 'working');
      liveLog(who, `${h.agent_type || 'Subagent'} started`);
      break;
    case 'SubagentStop': {
      if (!h.agent_type) break;
      const i = openLinks.findLastIndex((l) => l.agent === h.agent_type);
      if (i >= 0) { const l = openLinks.splice(i, 1)[0]; emitLink('report', l.to, l.from, l.task, l.agent); }
      set(who, 'done', `${h.agent_type} finished`);
      liveLog(who, `${h.agent_type} finished`);
      break;
    }
    case 'PermissionRequest':
      set(who, 'waiting', `Waiting for permission: ${h.tool_name || 'tool'}`);
      liveLog(who, `Permission requested: ${describeTool(h.tool_name, input)}`);
      break;
    case 'PermissionDenied':
      if (state[who].state === 'waiting') set(who, 'working', '');
      liveLog(who, `Permission denied: ${h.tool_name || 'tool'}`);
      break;
    case 'Stop': set(who, 'done'); liveLog(who, 'Replied'); break;
    case 'StopFailure': set(who, 'error', 'Stopped with an error'); liveLog(who, 'Stopped with an error'); break;
  }
}

// ================= Today's plan and approval queue (read-only) =================
const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const DEMO_PLAN = {
  goal: 'Ship the case-study section and announce it',
  rows: [
    ['1', 'dev', 'done', 'Add a case-study section to the landing page', 'revenue', 'section live at /cases', '12/05', '(quality gate passed)'],
    ['2', 'marketing', 'doing', 'Write the launch announcement (after: #1)', 'promotion', 'draft in approval queue', '12/05', ''],
    ['3', 'sales', 'todo', 'Draft a proposal template for inbound leads', 'revenue', 'template saved to sales/proposals/', '', ''],
    ['4', 'publishing', 'todo', 'Outline chapter 3 of the handbook', 'revenue', 'outline saved to books/handbook/', '', ''],
    ['5', 'finance', 'awaiting-approval', 'Prepare this month\'s invoice drafts', 'revenue', 'drafts in approval queue', '', 'AQ-012'],
  ],
  approvals: ['[AQ-011] marketing: Publish the launch post on the blog | drafts/launch-post.md', '[AQ-012] finance: Send three invoice drafts | finance/invoices/'],
};
const planRow = (c) => ({ no: c[0], dept: c[1], state: c[2], task: cut(c[3], 140), impact: c[4] || '', doneWhen: cut(c[5], 140), measureOn: c[6] || '', result: cut(c[7], 140) });

async function readPlan() {
  const date = localDate();
  if (DEMO) return { date, exists: true, goal: DEMO_PLAN.goal, rows: DEMO_PLAN.rows.map(planRow) };
  const text = await readFile(path.join(COMPANY_DIR, 'daily-plan', `${date}.md`), 'utf8').catch(() => null);
  if (text == null) return { date, exists: false, goal: '', rows: [] };
  const rows = text.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l))
    .map((l) => planRow(l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())));
  return { date, exists: true, goal: (text.match(/^Goal today:\s*(.+)$/im) || [])[1] || '', rows };
}

async function readApprovals() {
  let lines = DEMO_PLAN.approvals.map((l) => '- ' + l);
  if (!DEMO) {
    const md = await readFile(path.join(COMPANY_DIR, 'approval-queue.md'), 'utf8').catch(() => '');
    const pending = md.split(/\n(?=## )/).find((s) => /^## Pending/i.test(s.trim())) || '';
    lines = pending.split('\n').filter((l) => /^(- |### )/.test(l));
  }
  return lines.map((l) => {
    const text = l.replace(/^(- |### )/, '');
    return { id: (text.match(/AQ-\d+/) || [''])[0], title: cut(text.replace(/^\[AQ-\d+\]\s*/, ''), 200) };
  });
}

async function planTask(dept, num) {
  const { rows } = await readPlan();
  const row = rows.find((r) => (num ? r.no === String(num) : r.dept === dept && r.state === 'doing'));
  return row ? `#${row.no} ${row.task}` : '';
}

// ================= Unattended runs (.company/scripts/logs/events.jsonl) =================
// claude_run appends {"ts","job","state"}; job is the department id or gate-<dept>.
// The quality gate appends {"ts","job":"gate-<dept>","state":"gate","plan":"<n>","verdict":"VERDICT: ..."}.
async function onRunEvent(e, replay = false) {
  const job = String(e.job || ''), isGate = job.startsWith('gate-'), id = deptOf(isGate ? job.slice(5) : job);
  const t = Date.parse(e.ts) || Date.now();
  if (e.state === 'gate') {
    const verdict = String(e.verdict || ''), plan = e.plan ? ` #${e.plan}` : '';
    const pass = verdict === 'VERDICT: pass', reason = verdict.startsWith('VERDICT: reject:') ? verdict.slice(16).trim() : null;
    if (!pass && reason == null) return liveLog(id, `Quality gate${plan}: no verdict (left as done)`, t);
    liveLog(id, pass ? `Quality gate passed${plan}` : `Quality gate sent back${plan}: ${reason}`, t);
    if (replay) return;
    const task = await planTask(id, e.plan);
    set(id, pass ? 'done' : 'waiting', pass ? `Gate passed ${task}` : `Sent back: ${reason}`);
    return broadcast({ gate: { id, plan: e.plan || '', pass, reason: reason || '' } });
  }
  const labels = isGate
    ? { working: 'Quality gate: checking the deliverable', error: 'Quality gate run failed' }
    : { working: 'Unattended run started', done: 'Unattended run finished', error: 'Unattended run failed' };
  if (!labels[e.state]) return;
  liveLog(id, labels[e.state], t);
  if (replay) return;
  if (isGate) return e.state === 'working' && set(id, 'working', 'Quality gate checking');
  set(id, e.state, e.state === 'working' ? (await planTask(id)) || 'Unattended run' : e.state === 'error' ? labels.error : null);
}

let eventsOffset = null, eventsRest = '';
async function readRange(file, from, to) {
  const fh = await open(file, 'r');
  try {
    const buf = Buffer.alloc(to - from);
    await fh.read(buf, 0, buf.length, from);
    return buf.toString('utf8');
  } finally { await fh.close(); }
}
const parseLines = (text) => text.split('\n').flatMap((l) => { try { return l.trim() ? [JSON.parse(l)] : []; } catch { return []; } });
async function tailEvents() {
  let size;
  try { ({ size } = await stat(EVENTS_FILE)); } catch { if (eventsOffset === null) eventsOffset = 0; return; }
  if (eventsOffset === null) { // first look: show recent history in the live feed without changing desks
    const text = await readRange(EVENTS_FILE, Math.max(0, size - 64 * 1024), size);
    for (const e of parseLines(text).slice(-100)) await onRunEvent(e, true);
    eventsOffset = size;
    return;
  }
  if (size < eventsOffset) { eventsOffset = 0; eventsRest = ''; } // truncated or rotated
  if (size === eventsOffset) return;
  const end = Math.min(size, eventsOffset + MAX_BODY_BYTES);
  const lines = (eventsRest + await readRange(EVENTS_FILE, eventsOffset, end)).split('\n');
  eventsOffset = end;
  eventsRest = lines.pop();
  for (const e of parseLines(lines.join('\n'))) await onRunEvent(e);
}
let tailing = false;
setInterval(async () => {
  if (tailing) return;
  tailing = true;
  try { await tailEvents(); } catch (err) { console.error('events.jsonl:', err.message); } finally { tailing = false; }
}, 2000);

// ================= Demo mode =================
const DEMO_TASKS = {
  orch: ['Prepare the morning digest', 'Route the CEO request to departments', 'Sort the approval queue'],
  dev: ['Fix the signup form validation', 'Review the pull request', 'Run the test suite'],
  sales: ['Draft a proposal for a lead', 'Prepare follow-up emails', 'Update the pipeline sheet'],
  marketing: ['Draft this week\'s social posts', 'Write landing page headlines', 'Summarize traffic numbers'],
  publishing: ['Outline the next chapter', 'Proofread chapter 2', 'Build the EPUB'],
  finance: ['Draft this month\'s invoices', 'Reconcile payments', 'Write the monthly report'],
  legal: ['Review the terms of service diff', 'Check a contract draft', 'Run the OSS license audit'],
  cs: ['Draft replies to support tickets', 'Update the FAQ', 'Tag feedback by theme'],
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function demoStep() {
  const id = pick(DEPTS), desk = state[id], age = Date.now() - desk.ts, r = Math.random();
  if (desk.state === 'idle') {
    const task = pick(DEMO_TASKS[id]);
    if (id !== 'orch' && r < 0.35) {
      openLinks.push({ from: 'orch', to: id, agent: `${id}-agent`, task });
      emitLink('request', 'orch', id, task, `${id}-agent`);
      liveLog('orch', `Delegated to ${id}-agent: ${task}`);
    }
    set(id, 'working', task);
    liveLog(id, r < 0.35 ? `Received: ${task}` : 'Unattended run started');
  } else if (desk.state === 'working' && age > 12000) {
    if (r < 0.15) { set(id, 'waiting', 'Waiting for permission: Bash'); return liveLog(id, 'Permission requested: Run: npm test'); }
    if (r < 0.22) { set(id, 'error', 'Stopped with an error'); return liveLog(id, 'Unattended run failed'); }
    const i = openLinks.findIndex((l) => l.to === id);
    if (i >= 0) { const l = openLinks.splice(i, 1)[0]; emitLink('report', l.to, l.from, l.task, l.agent); }
    liveLog(id, 'Unattended run finished');
    if (id !== 'orch' && r < 0.6) {
      const pass = r < 0.48, reason = 'the done-when page is not live yet';
      liveLog(id, pass ? 'Quality gate passed #2' : `Quality gate sent back #2: ${reason}`);
      broadcast({ gate: { id, plan: '2', pass, reason: pass ? '' : reason } });
    }
    set(id, 'done', desk.task);
  } else if (desk.state === 'waiting' && age > 4000) {
    set(id, 'working', pick(DEMO_TASKS[id]));
    liveLog(id, describeTool('Bash', { description: 'Run the test suite' }));
  } else if (desk.state === 'error' && age > 5000) {
    set(id, 'idle', '');
  } else if (desk.state === 'working') {
    liveLog(id, describeTool(pick(['Read', 'Edit', 'Grep', 'WebSearch']), { file_path: pick(['README.md', 'docs/pricing.md', 'src/app.js', 'notes/plan.md']), pattern: 'TODO', query: 'pricing pages' }));
  }
}
function startDemo() {
  set('orch', 'working', DEMO_TASKS.orch[1]);
  set('dev', 'working', DEMO_TASKS.dev[0]);
  set('marketing', 'working', DEMO_TASKS.marketing[0]);
  set('finance', 'waiting', 'Waiting for permission: Write');
  set('legal', 'done', DEMO_TASKS.legal[0]);
  setInterval(demoStep, 900);
}

// ================= HTTP =================
function readJson(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > MAX_BODY_BYTES) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}
const sendJson = (res, status, obj) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
const STATES = ['idle', 'working', 'waiting', 'done', 'error'];

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = `${req.method} ${url.pathname}`;
  if (route === 'GET /' || route === 'GET /index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    return res.end(await readFile(path.join(OFFICE_DIR, 'index.html')));
  }
  // The token is handed out only to a page opened on this machine (to build the link for another device)
  if (route === 'GET /local-token') {
    if (!sameMachine(req)) return sendJson(res, 403, { error: 'forbidden' });
    return sendJson(res, 200, { token: TOKEN, remoteUrl: HOST === '127.0.0.1' ? null : `http://${lanAddress()}:${PORT}/?token=${TOKEN}` });
  }
  if (!allowed(req, url)) return sendJson(res, 401, { error: 'token required' });
  if (route === 'GET /events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify({ agents: state, live, links: { open: openLinkList(), history: linkHistory.slice(-20) }, demo: DEMO })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (route === 'GET /state') return sendJson(res, 200, state);
  if (route === 'GET /panel') {
    const [plan, approvals] = await Promise.all([readPlan(), readApprovals()]);
    return sendJson(res, 200, { plan, approvals });
  }
  if (route === 'POST /hook') { onHook(await readJson(req)); return sendJson(res, 200, {}); }
  // For scripts and other tools: POST /event {"agent":"dev","state":"working","task":"..."}
  if (route === 'POST /event') {
    const b = await readJson(req), ok = STATES.includes(b.state);
    if (ok) set(deptOf(b.agent), b.state, b.task);
    return sendJson(res, ok ? 200 : 400, { ok });
  }
  res.writeHead(404);
  res.end('not found');
}).listen(PORT, HOST, () => {
  console.log(`AI-CEO Framework Office: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}${DEMO ? ' (demo mode)' : ''}`);
  console.log(`Project: ${PROJECT_DIR}`);
  if (HOST !== '127.0.0.1') console.log(`Other devices: http://${lanAddress()}:${PORT}/?token=${TOKEN}`);
  if (DEMO) startDemo();
});
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25000);
