const EXAM_ID = 'terceiro-motor-v1-30q';
const TOTAL = 30;
const MIN_CORRECT = 24;
const MAX_BYTES = 16384;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function reply(status, payload, origin) {
  return new Response(JSON.stringify(payload), { status, headers: cors(origin) });
}

function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\x00-\x1f]/g, ' ').replace(/[*_`<>]/g, '').trim().slice(0, max);
}

function validate(body) {
  if (!body || body.examId !== EXAM_ID) return null;
  const id = typeof body.attemptId === 'string' ? body.attemptId : '';
  if (!/^[A-Za-z0-9-]{8,100}$/.test(id)) return null;
  const user = body.user || {};
  const name = clean(user.name, 160), email = clean(user.email, 200), squad = clean(user.squad, 40);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['Delta', 'Falcons'].includes(squad)) return null;
  const result = body.result || {};
  if (result.total !== TOTAL || !Number.isInteger(result.correct) || result.correct < 0 || result.correct > TOTAL) return null;
  if (typeof result.disqualified !== 'boolean') return null;
  const disqualified = result.disqualified;
  if (disqualified && (result.correct !== 0 || result.score !== 0)) return null;
  const score = Number((result.correct * 100 / TOTAL).toFixed(2));
  if (typeof result.score !== 'number' || result.score !== score) return null;
  const status = disqualified ? 'DESCLASSIFICADO' : result.correct >= MIN_CORRECT ? 'APROVADO' : 'REPROVADO';
  if (result.status !== status) return null;
  const reason = clean(result.disqualificationReason, 300);
  if (disqualified && !reason) return null;
  return { id, name, email, squad, score, correct: result.correct, status, reason, disqualified };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return new Response('Origem não permitida.', { status: 403, headers: { 'Cache-Control': 'no-store' } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'Use POST.' }, origin);
    if (!env.CHAT_WEBHOOK_URL) return reply(503, { ok: false, error: 'Integração ainda não configurada.' }, origin);
    let webhook;
    try { webhook = new URL(env.CHAT_WEBHOOK_URL); } catch { return reply(503, { ok: false, error: 'Integração inválida.' }, origin); }
    if (webhook.protocol !== 'https:' || webhook.hostname !== 'chat.googleapis.com' || !webhook.pathname.startsWith('/v1/spaces/')) {
      return reply(503, { ok: false, error: 'Integração inválida.' }, origin);
    }
    if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply(413, { ok: false, error: 'Conteúdo muito grande.' }, origin);
    if (!(request.headers.get('Content-Type') || '').toLowerCase().startsWith('application/json')) return reply(415, { ok: false, error: 'Envie JSON.' }, origin);
    let payload;
    try {
      const raw = await request.text();
      if (new TextEncoder().encode(raw).length > MAX_BYTES) return reply(413, { ok: false, error: 'Conteúdo muito grande.' }, origin);
      payload = JSON.parse(raw);
    } catch { return reply(400, { ok: false, error: 'JSON inválido.' }, origin); }
    const item = validate(payload);
    if (!item) return reply(400, { ok: false, error: 'Resultado inválido.' }, origin);
    const key = 'exam:' + EXAM_ID + ':' + item.id;
    if (env.EXAM_RESULTS) {
      try {
        if (await env.EXAM_RESULTS.get(key)) return reply(200, { ok: true, duplicate: true, attemptId: item.id }, origin);
      } catch { return reply(503, { ok: false, error: 'Registro de envio indisponível.' }, origin); }
    }
    const text = [
      '*Resultado da Prova de Nivelamento — Terceiro Motor*', '',
      'Nome: ' + item.name, 'Email: ' + item.email, 'Squad: ' + item.squad,
      'Nota: ' + String(item.score).replace('.', ',') + '/100',
      'Acertos: ' + item.correct + '/' + TOTAL, 'Status: ' + item.status,
      item.disqualified ? 'Motivo: ' + item.reason : '', 'Tentativa: ' + item.id
    ].filter((s, i) => s || i === 1).join('\n');
    let upstream;
    try {
      upstream = await fetch(webhook.href, {
        method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ text }), signal: AbortSignal.timeout(10000)
      });
    } catch { return reply(502, { ok: false, error: 'Não foi possível confirmar o envio ao Chat.' }, origin); }
    if (!upstream.ok) return reply(502, { ok: false, error: 'O Google Chat não confirmou o envio.' }, origin);
    if (env.EXAM_RESULTS) {
      try { await env.EXAM_RESULTS.put(key, 'sent', { expirationTtl: 604800 }); }
      catch { return reply(200, { ok: true, attemptId: item.id, deduplicationRecorded: false }, origin); }
    }
    return reply(200, { ok: true, attemptId: item.id }, origin);
  }
};
