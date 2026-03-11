/* ══ CURSOS ══════════════════════════════════════════════════ */
const CURSOS = [
  { label: 'Módulo Junior 01A — Semântica e Pragmática',      valor: 280.00 },
  { label: 'Módulo Junior 02A — Morfossintaxe Aplicada',      valor: 314.15 },
  { label: 'Módulo Junior 03B — Fonologia Contrastiva',       valor: 298.50 },
  { label: 'Módulo Pleno 01 — Linguística Textual',           valor: 420.00 },
  { label: 'Módulo Pleno 02 — Análise do Discurso',           valor: 450.00 },
  { label: 'Módulo Pleno 03 — Sociolinguística',              valor: 390.00 },
  { label: 'Módulo Avançado — Psicolinguística',              valor: 530.00 },
  { label: 'Módulo Avançado — Aquisição da Linguagem',        valor: 510.00 },
  { label: 'Curso Intensivo de Redação Acadêmica',            valor: 195.00 },
  { label: 'Workshop de Comunicação Empresarial',             valor: 160.00 },
  { label: 'Semana de Imersão Linguística — Avançado',        valor: 680.00 },
  { label: 'Revisão e Edição de Textos Científicos',          valor: 245.00 },
];

/* ══ STATE ═══════════════════════════════════════════════════ */
let titulos = [];
let currentStep = 1;
const SL = { ok:'Pago', pending:'Pendente', late:'Atrasado' };

/* ══ INIT ════════════════════════════════════════════════════ */
(function init() {
  // popular combobox de cursos
  const sel = document.getElementById('tCurso');
  CURSOS.forEach((c, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = c.label;
    sel.appendChild(opt);
  });
  // gerar número inicial
  regenNum();
  updatePreview();
})();

/* ══ UTILS ═══════════════════════════════════════════════════ */
function fmtDate(iso) {
  if (!iso) return '—';
  const [y,m,d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
function fmtCur(v) { return 'R$ ' + v.toFixed(2).replace('.',','); }
function toFloat(s) { return parseFloat((s||'0').replace(/\./g,'').replace(',','.')) || 0; }
function maskCur(inp) {
  let v = inp.value.replace(/\D/g,'');
  if (!v) { inp.value = ''; return; }
  inp.value = (parseInt(v)/100).toFixed(2).replace('.',',');
}

/* ══ GERAR NÚMERO ALEATÓRIO ══════════════════════════════════ */
function regenNum() {
  const n = Math.floor(1000000 + Math.random() * 8999999).toString();
  document.getElementById('tNum').value = n;
  updatePreview();
}

/* ══ CURSO SELECIONADO ═══════════════════════════════════════ */
function onCursoChange() {
  const sel   = document.getElementById('tCurso');
  const idx   = sel.value;
  const vInp  = document.getElementById('tValor');

  if (idx === '') {
    vInp.value = '';
    vInp.classList.remove('auto-filled');
  } else {
    const curso = CURSOS[parseInt(idx)];
    vInp.value = curso.valor.toFixed(2).replace('.',',');
    vInp.classList.add('auto-filled');
  }
  updatePreview();
}

/* ══ STEPPER UI ══════════════════════════════════════════════ */
function updateStepper() {
  [1,2,3].forEach(i => {
    const pill = document.getElementById('pill-'+i);
    const bbl  = document.getElementById('bbl-'+i);
    if (!pill) return;
    pill.classList.remove('active','done');
    if (i < currentStep)       { pill.classList.add('done');   bbl.textContent = '✓'; }
    else if (i === currentStep) { pill.classList.add('active'); bbl.textContent = i;   }
    else                        {                               bbl.textContent = i;   }
  });
  [1,2].forEach(i => {
    const c = document.getElementById('conn-'+i);
    if (c) c.classList.toggle('done', i < currentStep);
  });
}

function jumpTo(n) {
  if (n >= currentStep) return;
  goBack(currentStep, n);
}

/* ══ NAVIGATION ══════════════════════════════════════════════ */
function transition(fromId, toId, direction) {
  const from = document.getElementById(fromId);
  const to   = document.getElementById(toId);
  const exitClass = direction === 'forward' ? 'exit' : 'back-exit';

  from.classList.add(exitClass);
  setTimeout(() => {
    from.classList.remove('active', 'exit', 'back-exit', 'back');
    to.classList.remove('exit', 'back-exit', 'active', 'back');
    if (direction === 'back') {
      to.classList.add('back', 'active');
    } else {
      to.classList.add('active');
    }
  }, 230);
}

function goNext(fromStep) {
  if (fromStep === 1) {
    const t = getTitulo();
    if (t.num !== '—' && t.desc !== '— Selecione um curso —' && t.desc !== '') {
      if (!titulos.find(x => x.num === t.num)) titulos.push(t);
    }
    populateStep2();
  }
  if (fromStep === 2) populateStep3();

  currentStep = fromStep + 1;
  updateStepper();
  transition('step'+fromStep, 'step'+currentStep, 'forward');
}

function goBack(fromStep, targetStep) {
  const to = targetStep || (fromStep - 1);
  currentStep = to;
  updateStepper();
  transition('step'+fromStep, 'step'+to, 'back');
}

/* ══ STEP 1 ══════════════════════════════════════════════════ */
function getPagador() {
  return {
    nome:  document.getElementById('pNome').value.trim()  || '—',
    email: document.getElementById('pEmail').value.trim() || '—',
    doc:   document.getElementById('pDoc').value.trim()   || '—',
  };
}

function getTitulo() {
  const sel = document.getElementById('tCurso');
  const idx = sel.value;
  const desc = idx !== '' ? CURSOS[parseInt(idx)].label : (sel.options[sel.selectedIndex]?.text || '—');
  return {
    num:    document.getElementById('tNum').value    || '—',
    desc,
    valor:  document.getElementById('tValor').value  || '0,00',
    venc:   document.getElementById('tVenc').value,
    agen:   document.getElementById('tAgen').value,
    status: document.getElementById('tStatus').value
  };
}

function updatePreview() {
  const t = getTitulo();
  document.getElementById('pNum').textContent   = t.num || '—';
  document.getElementById('pDesc').textContent  = t.desc || 'Selecione um curso';
  document.getElementById('pValor').textContent = t.valor ? 'R$ ' + t.valor : 'R$ —';
  document.getElementById('pVenc').textContent  = fmtDate(t.venc);
  document.getElementById('pAgen').textContent  = fmtDate(t.agen);
  const sb = document.getElementById('pStatus');
  sb.textContent = SL[t.status] || t.status;
  sb.className = 'sbadge ' + t.status;
}

function addAndClear() {
  const t = getTitulo();
  if (t.num !== '—' && !titulos.find(x => x.num === t.num)) titulos.push(t);
  document.getElementById('tCurso').value = '';
  document.getElementById('tValor').value = '';
  document.getElementById('tValor').classList.remove('auto-filled');
  document.getElementById('tVenc').value  = '';
  document.getElementById('tAgen').value  = '';
  document.getElementById('tStatus').value = 'pending';
  regenNum();
  updatePreview();
}

/* ══ STEP 2 ══════════════════════════════════════════════════ */
function populateStep2() {
  const p = getPagador();
  document.getElementById('s2Nome').textContent  = p.nome;
  document.getElementById('s2Doc').textContent   = p.doc;
  document.getElementById('s2Email').textContent = p.email;

  const container = document.getElementById('chipContainer');
  const empty     = document.getElementById('emptyChips');
  container.innerHTML = '';

  if (titulos.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    titulos.forEach((t, i) => {
      const d = document.createElement('div');
      d.className = 'chip';
      d.innerHTML = `
        <div class="chip-l">
          <span class="chip-num">${t.num}</span>
          <div>
            <div class="chip-desc">${t.desc}</div>
            <div class="chip-date">Venc. ${fmtDate(t.venc)} &nbsp;·&nbsp; <span class="sbadge ${t.status}" style="font-size:.62rem">${SL[t.status]}</span></div>
          </div>
        </div>
        <div class="chip-r">
          <span class="chip-val">R$ ${t.valor}</span>
          <button class="chip-rm" onclick="removeTitulo(${i})">✕</button>
        </div>`;
      container.appendChild(d);
    });
  }

  const tbody = document.getElementById('fatTbody');
  tbody.innerHTML = '';
  let total = 0;
  titulos.forEach(t => {
    total += toFloat(t.valor);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><span class="bn">${t.num}</span></td><td>${fmtDate(t.venc)}</td><td>${t.desc}</td><td class="mono tblue">R$ ${t.valor}</td><td class="mono tgreen">R$ ${t.valor}</td>`;
    tbody.appendChild(tr);
  });
  const lbl = `Total: ${titulos.length} título${titulos.length !== 1 ? 's' : ''}`;
  document.getElementById('fatLbl').textContent  = lbl;
  document.getElementById('fatPrev').textContent = fmtCur(total);
  document.getElementById('fatRec').textContent  = fmtCur(total);
}

function removeTitulo(i) { titulos.splice(i,1); populateStep2(); }

/* ══ STEP 3 ══════════════════════════════════════════════════ */
function populateStep3() {
  const p     = getPagador();
  const total = titulos.reduce((s,t) => s + toFloat(t.valor), 0);
  const lbl   = `Total: ${titulos.length} título${titulos.length !== 1 ? 's' : ''}`;

  document.getElementById('s3Nome').textContent  = p.nome;
  document.getElementById('s3Doc').textContent   = p.doc;
  document.getElementById('s3Email').textContent = p.email;
  document.getElementById('s3EmailAlert').textContent = p.email;

  const tbody = document.getElementById('confirmTbody');
  tbody.innerHTML = '';
  titulos.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><span class="bn">${t.num}</span></td><td>${fmtDate(t.venc)}</td><td>${t.desc}</td><td>${fmtDate(t.agen)}</td><td class="mono tblue">R$ ${t.valor}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('confirmLbl').textContent   = lbl;
  document.getElementById('confirmTotal').textContent = fmtCur(total);
  document.getElementById('heroTotal').textContent    = fmtCur(total);
  document.getElementById('heroDate').textContent     = new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'});

  const digits = (document.getElementById('cardNumber')?.value || '').replace(/\D/g,'');
  const holder = (document.getElementById('cardHolder')?.value || '').trim() || '—';
  const brand  = detect(digits);

  const csImg = document.getElementById('csImg');
  const csPh  = document.getElementById('csPh');
  if (brand && digits.length > 0) {
    csImg.src = brand.logo; csImg.alt = brand.name;
    csImg.style.display = 'block'; csPh.style.display = 'none';
    document.getElementById('csName').textContent = brand.name;
  } else {
    csImg.style.display = 'none'; csPh.style.display = 'block';
    document.getElementById('csName').textContent = 'Cartão';
  }

  const padded = digits.padEnd(16,'•');
  const parts  = padded.match(/.{1,4}/g) || ['••••','••••','••••','••••'];
  const masked = parts.map((p,i) => (i===0||i===3) ? p : '••••').join(' ');
  document.getElementById('csMasked').textContent  = masked;
  document.getElementById('csHolder').textContent  = holder;

  document.getElementById('mPagador').textContent = p.nome;
  document.getElementById('mMasked').textContent  = masked;
  document.getElementById('mTitulos').textContent = lbl;
  document.getElementById('mDate').textContent    = new Date().toLocaleDateString('pt-BR');
  document.getElementById('mTotal').textContent   = fmtCur(total);
}

/* ══ PAY MODAL ═══════════════════════════════════════════════ */
function openPayModal() {
  document.getElementById('payBd').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closePayModal() {
  document.getElementById('payBd').classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('paySpinner').style.display = 'none';
  document.getElementById('payBtnText').style.display = 'inline';
  document.getElementById('payBtn').disabled    = false;
  document.getElementById('payCancel').disabled = false;
  document.getElementById('progWrap').style.display = 'none';
  document.getElementById('progFill').style.width   = '0%';
}

function handleBdClick(e) { if (e.target === document.getElementById('payBd')) closePayModal(); }

function executePay() {
  document.getElementById('payBtn').disabled    = true;
  document.getElementById('payCancel').disabled = true;
  document.getElementById('paySpinner').style.display = 'block';
  document.getElementById('payBtnText').style.display = 'none';
  document.getElementById('progWrap').style.display   = 'block';

  let pct = 0;
  const fill = document.getElementById('progFill');
  const iv = setInterval(() => {
    pct += Math.random() * 22 + 8;
    if (pct >= 100) {
      pct = 100; fill.style.width = '100%';
      clearInterval(iv);
      setTimeout(() => { closePayModal(); showSuccess(); }, 360);
    }
    fill.style.width = Math.min(pct,100) + '%';
  }, 130);
}

function showSuccess() {
  const p     = getPagador();
  const total = titulos.reduce((s,t) => s + toFloat(t.valor), 0);
  document.getElementById('successNome').textContent  = p.nome;
  document.getElementById('successTotal').textContent = fmtCur(total);
  document.getElementById('successCount').textContent = titulos.length + ' título' + (titulos.length !== 1 ? 's' : '');
  document.getElementById('successDate').textContent  = new Date().toLocaleDateString('pt-BR');

  currentStep = 4;
  [1,2,3].forEach(i => {
    const p2 = document.getElementById('pill-'+i);
    const b  = document.getElementById('bbl-'+i);
    if (p2) { p2.classList.remove('active'); p2.classList.add('done'); }
    if (b)  b.textContent = '✓';
  });
  [1,2].forEach(i => { const c = document.getElementById('conn-'+i); if(c) c.classList.add('done'); });
  transition('step3','step4','forward');
}

function resetWizard() {
  titulos = []; currentStep = 1;
  ['step2','step3','step4'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active','exit','back-exit','back');
  });
  document.getElementById('step1').classList.remove('exit','back-exit','back');
  document.getElementById('step1').classList.add('active');
  document.getElementById('tCurso').value = '';
  document.getElementById('tValor').value = '';
  document.getElementById('tValor').classList.remove('auto-filled');
  document.getElementById('tVenc').value  = '';
  document.getElementById('tAgen').value  = '';
  document.getElementById('tStatus').value = 'pending';
  regenNum();
  updatePreview();
  updateStepper();
}

/* ══ CARD BRAND DETECTION ════════════════════════════════════ */
const BRANDS = [
  { name:'Visa',             logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/visa.svg',       bg:'linear-gradient(120deg,#eef2ff,#e4ecfc)', border:'#b8c8f0', regex:/^4/ },
  { name:'Mastercard',       logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/mastercard.svg', bg:'linear-gradient(120deg,#fff4ee,#fdeee4)', border:'#f0c8b0', regex:/^5[1-5]|^2(2[2-9][1-9]|[3-6]\d{2}|7([01]\d|20))/ },
  { name:'Elo',              logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/elo.svg',        bg:'linear-gradient(120deg,#fffbee,#fef6d4)', border:'#e8d880', regex:/^(4011|4312|4389|4514|4576|5041|5066|5090|6277|6362|6363|6500|6505|6516|6550)/ },
  { name:'American Express', logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/amex.svg',       bg:'linear-gradient(120deg,#eef8f4,#dcf2e8)', border:'#98d8be', regex:/^3[47]/ },
  { name:'Hipercard',        logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/hipercard.svg',  bg:'linear-gradient(120deg,#fff0f0,#fde2e2)', border:'#f0aaaa', regex:/^(606282|637095|637568|637599|637609|637612)/ },
  { name:'Diners Club',      logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/diners.svg',     bg:'linear-gradient(120deg,#f4f4f6,#ebebee)', border:'#c8c8d0', regex:/^3(?:0[0-5]|[68])/ },
  { name:'Discover',         logo:'https://cdn.jsdelivr.net/npm/payment-icons@1.1.0/min/flat/discover.svg',   bg:'linear-gradient(120deg,#fff6ee,#feedda)', border:'#f0c090', regex:/^6(?:011|22[1-9]|4[4-9]|5)/ },
];
function detect(d) { for (const b of BRANDS) if (b.regex.test(d)) return b; return null; }

function applyLogo(imgId, phId, brand) {
  const img = document.getElementById(imgId), ph = document.getElementById(phId);
  if (brand) { img.src=brand.logo; img.alt=brand.name; img.style.display='block'; ph.style.display='none'; }
  else        { img.style.display='none'; ph.style.display='block'; }
}

function handleCard(input) {
  const d = input.value.replace(/\D/g,'').slice(0,16);
  input.value = d.match(/.{1,4}/g)?.join(' ') || d;
  const brand = detect(d);
  const prev  = document.getElementById('cardPreview');
  applyLogo('prevImg','prevPh', brand);
  applyLogo('inputImg','inputPh', brand);
  document.getElementById('prevName').textContent = brand ? brand.name : (d.length ? 'Não identificado' : 'Bandeira');
  document.getElementById('prevSub').textContent  = brand ? 'Bandeira detectada automaticamente' : (d.length ? 'Verifique o número' : 'Digite o número do cartão');
  prev.style.background  = brand ? brand.bg    : 'linear-gradient(120deg,#f0f4ff,#ebe7f9)';
  prev.style.borderColor = brand ? brand.border : 'var(--border)';
  const padded = d.padEnd(16,'•');
  const parts  = padded.match(/.{1,4}/g) || ['••••','••••','••••','••••'];
  document.getElementById('maskedNum').textContent = parts.map((p,i)=>(i===0||i===3)?p:'••••').join(' ');
}

function handleExp(input) {
  let v = input.value.replace(/\D/g,'');
  if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2,4);
  input.value = v;
}

document.querySelectorAll('.chk-label').forEach(l => {
  l.addEventListener('click', () => { const cb = l.querySelector('input'); cb.checked = !cb.checked; });
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closePayModal(); });