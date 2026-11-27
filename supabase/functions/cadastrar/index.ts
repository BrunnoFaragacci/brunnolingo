// Cria contas do Brunnolingo com nome de usuário e senha, sem e-mail.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGENS = ['https://brunnofaragacci.github.io', 'http://localhost:8095'];
// Domínio reservado: nunca recebe mensagens, portanto não permite tomar a conta por e-mail.
const DOMINIO = 'usuarios.brunnolingo.invalid';
const MAX_POR_HORA = 10;
const MAX_CONTAS = 100;

Deno.serve(async (req: Request) => {
  const origem = req.headers.get('origin') ?? '';
  const cabecalhos = {
    'Access-Control-Allow-Origin': ORIGENS.includes(origem) ? origem : ORIGENS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
  const responder = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: cabecalhos });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cabecalhos });
  if (req.method !== 'POST') return responder(405, { erro: 'Método não permitido.' });

  let corpo: { usuario?: unknown; senha?: unknown };
  try {
    corpo = await req.json();
  } catch {
    return responder(400, { erro: 'Requisição inválida.' });
  }
  const usuario = typeof corpo?.usuario === 'string' ? corpo.usuario.trim().toLowerCase() : '';
  const senha = typeof corpo?.senha === 'string' ? corpo.senha : '';
  if (!/^[a-z0-9._]{3,20}$/.test(usuario)) {
    return responder(400, { erro: 'O usuário deve ter de 3 a 20 caracteres: letras sem acento, números, ponto ou sublinhado.' });
  }
  if (senha.length < 8 || new TextEncoder().encode(senha).length > 72) {
    return responder(400, { erro: 'A senha deve ter de 8 a 72 caracteres.' });
  }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const umaHoraAtras = new Date(Date.now() - 3600_000).toISOString();
  const total = await admin.from('contas').select('*', { count: 'exact', head: true });
  const recentes = await admin.from('contas').select('*', { count: 'exact', head: true }).gte('criado_em', umaHoraAtras);
  if (total.error || recentes.error) return responder(500, { erro: 'Não foi possível criar a conta agora.' });
  if ((total.count ?? 0) >= MAX_CONTAS || (recentes.count ?? 0) >= MAX_POR_HORA) {
    return responder(429, { erro: 'Limite de novas contas atingido. Tente novamente mais tarde.' });
  }

  const existente = await admin.from('contas').select('user_id').eq('usuario', usuario).maybeSingle();
  if (existente.data) return responder(409, { erro: 'Este nome de usuário já está em uso.' });

  const criado = await admin.auth.admin.createUser({
    email: `${usuario}@${DOMINIO}`,
    password: senha,
    email_confirm: true,
    user_metadata: { usuario },
  });
  if (criado.error || !criado.data.user) {
    const codigo = criado.error?.code ?? '';
    if (codigo === 'email_exists' || codigo === 'user_already_exists') {
      return responder(409, { erro: 'Este nome de usuário já está em uso.' });
    }
    if (codigo === 'weak_password') return responder(400, { erro: 'Escolha uma senha mais forte.' });
    console.error('createUser', codigo, criado.error?.message);
    return responder(500, { erro: 'Não foi possível criar a conta agora.' });
  }

  const conta = await admin.from('contas').insert({ user_id: criado.data.user.id, usuario });
  if (conta.error) {
    console.error('contas', conta.error.message);
    await admin.auth.admin.deleteUser(criado.data.user.id);
    return responder(500, { erro: 'Não foi possível criar a conta agora.' });
  }
  return responder(201, { ok: true });
});
