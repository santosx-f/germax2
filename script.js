
// GERMAX - HTML/CSS/JS puro, sem PHP - COM BANCO DE DADOS (Supabase/PostgreSQL)
// Se config.js tiver URL+KEY válidas -> usa o banco online.
// Se não -> usa localStorage como reserva, até você configurar.
const SEGUROS=[
 ["Auto","Roubo, colisão e terceiros","Para quem tem carro, moto ou caminhonete"],
 ["Vida","Proteção para sua família","Para quem quer deixar quem ama amparado"],
 ["Residencial","Incêndio, roubo e danos","Para casa ou apartamento"],
 ["Empresarial","Estoque, prédio e responsabilidade","Para empresa, loja e escritório"],
 ["Saúde","Consultas, exames e hospital","Para você, família ou empresa"],
 ["Viagem","Médico, bagagem e cancelamento","Para viajar tranquilo"],
 ["Rural / Agro","Safra, máquinas e animais","Para produtor rural"],
 ["Fiança Locatícia","Aluguel sem fiador","Para quem vai alugar"],
 ["Bike","Roubo e danos","Para quem pedala"],
 ["Pet","Vet e emergências","Para seu cachorro ou gato"],
 ["Celular / Equipamentos","Roubo, quebra e oxidação","Para celular, notebook e câmera"],
 ["Consórcio","Carro, moto, casa e serviços","Para planejar sem juros"],
];
const $=s=>document.querySelector(s);
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

// ===== BANCO ONLINE (Supabase) =====
const DB = window.GERMAX_DB || {};
const TEM_BANCO = DB.SUPABASE_URL && DB.SUPABASE_URL.startsWith('http') && DB.SUPABASE_ANON_KEY && !DB.SUPABASE_ANON_KEY.includes('COLE_AQUI');
async function sb(table, method='GET', body=null, query=''){
  const r = await fetch(`${DB.SUPABASE_URL}/rest/v1/${table}${query}`, {
    method, headers:{ apikey: DB.SUPABASE_ANON_KEY, Authorization:'Bearer '+DB.SUPABASE_ANON_KEY, 'Content-Type':'application/json', Prefer:'return=representation' },
    body: body ? JSON.stringify(body) : null
  });
  if(!r.ok) throw new Error('Banco: '+r.status+' - '+await r.text());
  return r.json();
}
async function dbCriarUsuario(u){ if(!TEM_BANCO){ const a=load('germax_usuarios',[]); a.push(u); save('germax_usuarios',a); return u; } return (await sb('usuarios','POST',{nome:u.nome,email:u.email,whatsapp:u.whatsapp,senha_hash:u.senha}))[0]; }
async function dbBuscarUsuario(email){ if(!TEM_BANCO) return load('germax_usuarios',[]).find(x=>x.email===email)||null;
  const r=await sb('usuarios','GET',null,'?email=eq.'+encodeURIComponent(email)+'&select=*'); return r[0]||null; }
async function dbAtualizarSenha(email,novoHash){ if(!TEM_BANCO){ const a=load('germax_usuarios',[]); const i=a.findIndex(x=>x.email===email); if(i<0) return false; a[i].senha=novoHash; save('germax_usuarios',a); return true; }
  const u=await dbBuscarUsuario(email); if(!u) return false; await sb('usuarios','PATCH',{senha_hash:novoHash},'?id=eq.'+u.id); return true; }
async function dbCriarCotacao(c){ if(!TEM_BANCO){ const a=load('germax_cotacoes',[]); a.push(c); save('germax_cotacoes',a); return c; }
  return (await sb('cotacoes','POST',{usuario_email:c.email||null,nome:c.nome,whatsapp:c.whatsapp,tipo:c.tipo,cidade:c.cidade,mensagem:c.mensagem,status:'Recebida'}))[0]; }
async function dbMinhasCotacoes(email){ if(!TEM_BANCO) return load('germax_cotacoes',[]).filter(c=>c.email===email);
  return await sb('cotacoes','GET',null,'?usuario_email=eq.'+encodeURIComponent(email)+'&order=criado_em.desc&select=*'); }
async function dbTodasCotacoes(){ if(!TEM_BANCO) return load('germax_cotacoes',[]).slice().reverse();
  return await sb('cotacoes','GET',null,'?order=criado_em.desc&select=*'); }
// ===== ADMIN =====
const ADMIN_EMAIL='germaxcentral@gmail.com';
const ADMIN_HASH='82ed8015d802fd9f1501ab38da0f49f412478efd87c0f787d56c62e2756aa9bd'; // SHA-256 da senha
function ehAdmin(){ const u=usuarioAtual(); return !!(u && u.admin && u.email===ADMIN_EMAIL); }
function senhaDoRegistro(u){ return u.senha || u.senha_hash; }

// ===== UI: seguros =====
const grid=$('#gridSeguros'), tipo=$('#tipoSeguro');
function renderSeguros(filtro=''){
  grid.innerHTML=''; tipo.innerHTML='';
  SEGUROS.filter(([n])=>n.toLowerCase().includes(filtro.toLowerCase())).forEach(([n,c,p])=>{
    const d=document.createElement('div'); d.className='card';
    d.innerHTML=`<h3>${n}</h3><p><b>Cobre:</b> ${c}</p><p>${p}</p><button class="btn btn-preto" data-seguro="${n}">Cotar este</button>`;
    d.querySelector('button').onclick=()=>{tipo.value=n; document.querySelector('#cotacao').scrollIntoView({behavior:'smooth'});};
    grid.appendChild(d);
  });
  SEGUROS.forEach(([n])=>{const o=document.createElement('option');o.textContent=n;tipo.appendChild(o)});
}
renderSeguros();
$('#buscaSeguro').oninput=e=>renderSeguros(e.target.value);
$('#btnMenu').onclick=()=>$('#menu').classList.toggle('aberto');

// ===== Sessão: lembrar de mim =====
function usuarioAtual(){ return load('germax_sessao',null) || (()=>{try{return JSON.parse(sessionStorage.getItem('germax_sessao_temp'))}catch(e){return null}})(); }
function atualizarTopo(){
  const u=usuarioAtual(); const logado=!!u;
  $('#btnEntrar').classList.toggle('hidden',logado);
  $('#btnMinhaArea').classList.toggle('hidden',!logado);
  $('#btnSair').classList.toggle('hidden',!logado);
  $('#saudacao').classList.toggle('hidden',!logado);
  $('#btnAdmin').classList.toggle('hidden',!ehAdmin());
  if(logado) $('#saudacao').textContent='Olá, '+u.nome.split(' ')[0] + (TEM_BANCO ? ' • banco online' : ' • modo local');
}
atualizarTopo();
const modal=$('#modalLogin');
$('#btnEntrar').onclick=()=>modal.classList.remove('hidden');
$('#fecharLogin').onclick=()=>modal.classList.add('hidden');
$('#abaEntrar').onclick=()=>mostrarAba('entrar'); $('#abaCriar').onclick=()=>mostrarAba('criar');
function mostrarAba(q){$('#formEntrar').classList.toggle('hidden',q!=='entrar');$('#formCriar').classList.toggle('hidden',q!=='criar');$('#formSenha').classList.add('hidden');$('#abaEntrar').classList.toggle('ativa',q==='entrar');$('#abaCriar').classList.toggle('ativa',q==='criar')}
$('#btnEsqueci').onclick=()=>{$('#formEntrar').classList.add('hidden');$('#formCriar').classList.add('hidden');$('#formSenha').classList.remove('hidden')};

// Criar conta -> SALVA NO BANCO
$('#formCriar').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target);
  try{
    if(await dbBuscarUsuario(f.get('email'))){$('#msgCriar').textContent='Esse e-mail já tem conta. Faça login.';return}
    const novo={nome:f.get('nome'),email:f.get('email'),whatsapp:f.get('whatsapp'),senha:await hash(f.get('senha'))};
    await dbCriarUsuario(novo);
    save('germax_sessao',{nome:novo.nome,email:novo.email});
    $('#msgCriar').textContent='Conta criada no banco! Você já está logado.'; atualizarTopo(); setTimeout(()=>modal.classList.add('hidden'),900);
  }catch(err){ console.error(err); $('#msgCriar').textContent='Erro ao salvar no banco. Confira config.js e o SQL no Supabase.'; }
};
// Entrar -> BUSCA NO BANCO
$('#formEntrar').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target);
  try{
    const emailLogin=String(f.get('email')).trim().toLowerCase();
    if(emailLogin===ADMIN_EMAIL){
      if(await hash(f.get('senha'))!==ADMIN_HASH){$('#msgEntrar').textContent='E-mail ou senha incorretos.';return}
      const adm={nome:'Admin GERMAX',email:ADMIN_EMAIL,admin:true};
      if($('#lembrarEntrar').checked) save('germax_sessao',adm); else sessionStorage.setItem('germax_sessao_temp',JSON.stringify(adm));
      $('#msgEntrar').textContent='Bem-vindo, administrador!'; atualizarTopo(); setTimeout(()=>modal.classList.add('hidden'),700); return;
    }
    const u=await dbBuscarUsuario(f.get('email'));
    if(!u || senhaDoRegistro(u)!==await hash(f.get('senha'))){$('#msgEntrar').textContent='E-mail ou senha incorretos.';return}
    if($('#lembrarEntrar').checked) save('germax_sessao',{nome:u.nome,email:u.email});
    else sessionStorage.setItem('germax_sessao_temp',JSON.stringify({nome:u.nome,email:u.email}));
    $('#msgEntrar').textContent='Bem-vindo, '+u.nome.split(' ')[0]+'!'; atualizarTopo(); setTimeout(()=>modal.classList.add('hidden'),700);
  }catch(err){ console.error(err); $('#msgEntrar').textContent='Erro ao conectar no banco. Confira config.js.'; }
};
// Esqueci senha -> ATUALIZA NO BANCO
$('#formSenha').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target);
  try{
    const ok=await dbAtualizarSenha(f.get('email'), await hash(f.get('nova')));
    if(!ok){$('#msgSenha').textContent='E-mail não encontrado.';return}
    $('#msgSenha').textContent='Senha atualizada no banco! Agora faça login.'; setTimeout(()=>mostrarAba('entrar'),900);
  }catch(err){ $('#msgSenha').textContent='Erro ao atualizar. Confira config.js.'; }
};
$('#btnSair').onclick=()=>{localStorage.removeItem('germax_sessao'); sessionStorage.removeItem('germax_sessao_temp'); atualizarTopo(); alert('Você saiu. Até logo!')};

// Minha área -> LÊ COTAÇÕES DO BANCO
$('#btnMinhaArea').onclick=async ()=>{
  const u=usuarioAtual(); if(!u) return;
  $('#tituloArea').textContent='Minha área — '+u.nome; $('#dadosArea').textContent='E-mail: '+u.email+' • Banco: '+(TEM_BANCO?'online (Supabase)':'local - configure config.js');
  try{
    const cot=await dbMinhasCotacoes(u.email);
    $('#listaCotacoes').innerHTML=cot.length?cot.map(c=>`<div class="cotacao-item"><b>${c.tipo}</b> — ${new Date(c.criado_em||c.data).toLocaleString('pt-BR')}<br>${c.nome} • ${c.cidade} • Status: <b>${c.status}</b><br>${c.mensagem||''}</div>`).join(''):'<p>Você ainda não tem cotações. Peça a primeira abaixo.</p>';
  }catch(err){ $('#listaCotacoes').innerHTML='<p>Erro ao carregar cotações do banco.</p>'; }
  $('#modalArea').classList.remove('hidden');
};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('#btnAdmin').onclick=async ()=>{
  if(!ehAdmin()) return;
  $('#modalAdmin').classList.remove('hidden');
  $('#listaAdmin').innerHTML='<p>Carregando...</p>';
  try{
    const cot=await dbTodasCotacoes();
    $('#resumoAdmin').textContent=cot.length+' cotação(ões) • Banco: '+(TEM_BANCO?'online (Supabase)':'local');
    $('#listaAdmin').innerHTML=cot.length?cot.map(c=>`<div class="cotacao-item"><b>${esc(c.tipo)}</b> — ${new Date(c.criado_em||c.data).toLocaleString('pt-BR')}<br>${esc(c.nome)} • WhatsApp: <a target="_blank" href="https://wa.me/55${esc(String(c.whatsapp).replace(/\D/g,''))}">${esc(c.whatsapp)}</a> • ${esc(c.cidade)}<br>Conta: ${esc(c.usuario_email||c.email||'sem login')} • Status: <b>${esc(c.status||'Recebida')}</b><br>${esc(c.mensagem)}</div>`).join(''):'<p>Nenhuma cotação ainda.</p>';
  }catch(err){ console.error(err); $('#listaAdmin').innerHTML='<p>Erro ao carregar cotações do banco.</p>'; }
};
$('#fecharAdmin').onclick=()=>$('#modalAdmin').classList.add('hidden');
$('#fecharArea').onclick=()=>$('#modalArea').classList.add('hidden');
$('#btnNovaCotacao').onclick=()=>{$('#modalArea').classList.add('hidden')};

// Cotação -> SALVA NO BANCO
$('#formCotacao').onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target); const u=usuarioAtual();
  const cot={nome:f.get('nome'),whatsapp:f.get('whatsapp'),tipo:f.get('tipo'),cidade:f.get('cidade'),mensagem:f.get('mensagem'),email:u?u.email:''};
  try{
    await dbCriarCotacao(cot);
    $('#msgCotacao').textContent='Cotação salva no banco! A GERMAX vai te chamar no WhatsApp.';
    const txt=`Olá! Quero uma cotação da GERMAX.%0A%0ANome: ${cot.nome}%0AWhatsApp: ${cot.whatsapp}%0ASeguro: ${cot.tipo}%0ACidade: ${cot.cidade}%0AMensagem: ${cot.mensagem}`;
    const btn=$('#btnWhatsCotacao'); btn.classList.remove('hidden'); btn.onclick=()=>window.open('https://wa.me/5566984261760?text='+txt,'_blank');
    if(!u) $('#msgCotacao').textContent+=' Crie uma conta para acompanhar em Minha área.';
    e.target.reset();
  }catch(err){ console.error(err); $('#msgCotacao').textContent='Erro ao salvar no banco. Confira config.js e rode o SQL no Supabase.'; }
};
if(!localStorage.getItem('germax_cookies')) $('#cookies').classList.remove('hidden');
$('#aceitarCookies').onclick=()=>{localStorage.setItem('germax_cookies','aceito');$('#cookies').classList.add('hidden')};
$('#rejeitarCookies').onclick=()=>{localStorage.setItem('germax_cookies','rejeitado');$('#cookies').classList.add('hidden')};
