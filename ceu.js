/* ===================== CÉU (mapa em tempo real) =====================
   Calculado no próprio aparelho com a astronomy-engine (astronomy.js): posições
   geocêntricas no zodíaco tropical, na eclíptica verdadeira da data. Ascendente e
   Meio do Céu só quando a pessoa dá a localização, que fica guardada só no aparelho. */
const CEU_PLANETAS=[
  {id:'Sun',nome:'Sol',gr:'Ἥλιος',g:'☉'},
  {id:'Moon',nome:'Lua',gr:'Σελήνη',g:'☽'},
  {id:'Mercury',nome:'Mercúrio',gr:'Στίλβων',g:'☿'},
  {id:'Venus',nome:'Vênus',gr:'Φωσφόρος',g:'♀'},
  {id:'Mars',nome:'Marte',gr:'Πυρόεις',g:'♂'},
  {id:'Jupiter',nome:'Júpiter',gr:'Φαέθων',g:'♃'},
  {id:'Saturn',nome:'Saturno',gr:'Φαίνων',g:'♄'}];
const CEU_SIGNOS=[
  ['Áries','Κριός','♈'],['Touro','Ταῦρος','♉'],['Gêmeos','Δίδυμοι','♊'],['Câncer','Καρκίνος','♋'],
  ['Leão','Λέων','♌'],['Virgem','Παρθένος','♍'],['Libra','Ζυγός','♎'],['Escorpião','Σκορπίος','♏'],
  ['Sagitário','Τοξότης','♐'],['Capricórnio','Αἰγόκερως','♑'],['Aquário','Ὑδροχόος','♒'],['Peixes','Ἰχθύες','♓']];
const TXT='︎'; /* força o desenho do símbolo como letra, não como emoji */
const CEU_LOC_KEY='okhema-local-ceu';

function ceuLon(corpo,date){
  const A=window.Astronomy;
  if(corpo==='Sun')return A.SunPosition(date).elon;
  if(corpo==='Moon')return A.EclipticGeoMoon(date).lon;
  const t=A.MakeTime(date);
  const s=A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t),A.GeoVector(A.Body[corpo],t,true)));
  return (s.lon%360+360)%360;
}
function ceuAscMc(date,lat,lon){
  const A=window.Astronomy,t=A.MakeTime(date);
  const th=((A.SiderealTime(t)*15+lon)%360+360)%360*Math.PI/180;
  const eps=A.e_tilt(t).tobl*Math.PI/180,phi=lat*Math.PI/180;
  const asc=(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(eps)+Math.tan(phi)*Math.sin(eps)))*180/Math.PI+360)%360;
  const mc=(Math.atan2(Math.sin(th),Math.cos(th)*Math.cos(eps))*180/Math.PI+360)%360;
  return {asc,mc};
}
const ceuGrau=l=>{const d=l%30,g=Math.floor(d),m=Math.floor((d-g)*60);return `${g}°${String(m).padStart(2,'0')}′`;};
const ceuVogal=p=>{const sp=ceuSpaira(p.nome);return sp?sp.s.rotulo:p.g;};
const ceuSigno=l=>CEU_SIGNOS[Math.floor(((l%360)+360)%360/30)];
function ceuSpaira(nome){const e=Object.entries(SPAIRAS).find(([id,s])=>s.tipo==='vogal'&&s.planeta===nome);return e?{id:e[0],s:e[1]}:null;}

let CEU_CACHE={chave:'',dados:null};
/* ---------- casas ---------- */
const CEU_CASAS_KEY='okhema-casas';
const CEU_SISTEMAS={inteiros:'Signos inteiros (helenístico)',iguais:'Casas iguais',porfirio:'Porfírio (quadrantes trissectados)'};
/* nomes dos lugares (τόποι) na tradição helenística e o planeta que se alegra em cada um */
const CEU_TOPOI=[
  ['Ὡροσκόπος','Horóscopo','Mercúrio'],['Ἅιδου πύλη','Porta do Hades',''],['Θεά','Deusa','Lua'],
  ['Ὑπόγειον','Subterrâneo',''],['Ἀγαθὴ Τύχη','Boa Fortuna','Vênus'],['Κακὴ Τύχη','Má Fortuna','Marte'],
  ['Δύσις','Poente',''],['Ἀργὸς τόπος','Lugar Ocioso',''],['Θεός','Deus','Sol'],
  ['Μεσουράνημα','Meio do Céu',''],['Ἀγαθὸς Δαίμων','Bom Daimon','Júpiter'],['Κακὸς Δαίμων','Mau Daimon','Saturno']];
const ROMANO=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
function ceuSistema(){try{const v=localStorage.getItem(CEU_CASAS_KEY);return CEU_SISTEMAS[v]?v:'inteiros';}catch(e){return 'inteiros';}}
const n360=x=>((x%360)+360)%360;
function ceuCuspides(ang,sis){
  const {asc,mc}=ang,c=new Array(12);
  if(sis==='iguais'){for(let i=0;i<12;i++)c[i]=n360(asc+30*i);return c;}
  if(sis==='porfirio'){
    const ic=n360(mc+180),dsc=n360(asc+180);
    const q=(a,b,i0)=>{const d=n360(b-a);c[i0]=a;c[i0+1]=n360(a+d/3);c[i0+2]=n360(a+2*d/3);};
    q(asc,ic,0);q(ic,dsc,3);q(dsc,mc,6);q(mc,asc,9);return c;}
  const s0=Math.floor(n360(asc)/30)*30;for(let i=0;i<12;i++)c[i]=n360(s0+30*i);return c;
}
function ceuCasaDe(lon,cus){for(let i=0;i<12;i++){const a=cus[i],b=cus[(i+1)%12];if(n360(lon-a)<n360(b-a)||n360(b-a)===0&&i===0)return i;}return 0;}
function ceuPosicoes(date){
  if(!window.Astronomy)return null;
  const chave=String(Math.floor(+date/60000));
  if(CEU_CACHE.chave===chave)return CEU_CACHE.dados;
  const depois=new Date(+date+6*3600e3);
  const pl=CEU_PLANETAS.map(p=>{const l=ceuLon(p.id,date),l2=ceuLon(p.id,depois);
    return Object.assign({},p,{lon:l,retro:p.id!=='Sun'&&p.id!=='Moon'&&((l2-l+540)%360-180)<0});});
  const A=window.Astronomy,fase=A.MoonPhase(date);
  const ilum=A.Illumination(A.Body.Moon,date).phase_fraction;
  const prox=q=>{try{return A.SearchMoonPhase(q,date,40).date;}catch(e){return null;}};
  const dados={pl,fase,ilum,nova:prox(0),cheia:prox(180)};
  CEU_CACHE={chave,dados};return dados;
}
function ceuNomeFase(f){
  if(f<6||f>=354)return 'Lua nova';if(f<84)return 'Lua crescente';if(f<96)return 'Quarto crescente';
  if(f<174)return 'Crescente gibosa';if(f<186)return 'Lua cheia';if(f<264)return 'Minguante gibosa';
  if(f<276)return 'Quarto minguante';return 'Lua minguante';
}
function ceuLocal(){try{const v=JSON.parse(localStorage.getItem(CEU_LOC_KEY)||'null');return v&&isFinite(v.lat)&&isFinite(v.lon)?v:null;}catch(e){return null;}}

/* ---------- a roda ---------- */
/* o Okhema em miniatura no centro da roda: os caminhos e as spairas, sem as letras.
   As sete spairas planetárias são tocáveis: a escolhida brilha, e brilha com ela o seu planeta na roda. */
function ceuOkhemaPos(cx,cy,raio){
  const ps=Object.values(SPAIRAS).map(s=>s.pos),mx=(Math.min(...ps.map(p=>p[0]))+Math.max(...ps.map(p=>p[0])))/2,my=(Math.min(...ps.map(p=>p[1]))+Math.max(...ps.map(p=>p[1])))/2;
  const k=raio/Math.max(...ps.map(([x,y])=>Math.hypot(x-mx,y-my)+27));
  return {k,P:([x,y])=>[cx+(x-mx)*k,cy+(y-my)*k]};
}
function ceuOkhema(cx,cy,raio,sel){
  const {k,P}=ceuOkhemaPos(cx,cy,raio),f=n=>n.toFixed(2);
  let g='<g class="ceu-okhema">';
  CAMINHOS.forEach(c=>{const [x1,y1]=P(SPAIRAS[c.de].pos),[x2,y2]=P(SPAIRAS[c.para].pos);
    g+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="var(--tinta)" stroke-width="${f(Math.max(8.2*k,2.2))}" stroke-linecap="round"/><line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="var(--folha)" stroke-width="${f(Math.max(4.6*k,1))}" stroke-linecap="round"/>`;});
  Object.entries(SPAIRAS).forEach(([id,s])=>{const [x,y]=P(s.pos);
    if(s.tipo==='centro'){g+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(27*k)}" fill="var(--acento)" stroke="var(--tinta)" stroke-width="${f(2.2*k)}"/>`;return;}
    const on=sel===id,disco=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(23*k)}" fill="${on?'var(--ouro)':'var(--creme)'}" stroke="var(--tinta)" stroke-width="${f(2.2*k)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(18*k)}" fill="none" stroke="var(--acento)" stroke-width="${f(1*k)}"/>`;
    if(s.tipo!=='vogal'){g+=disco;return;}
    g+=`<g class="ceu-sp${on?' on':''}" data-act="ceu-sel" data-sp="${id}" role="button" tabindex="0" aria-pressed="${on}" aria-label="Spaira ${esc(s.rotulo)}, ${esc(s.planeta)}">${on?`<circle class="halo" cx="${f(x)}" cy="${f(y)}" r="${f(23*k+4)}" fill="var(--ouro)"/>`:''}${disco}<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="transparent"/></g>`;});
  return g+'</g>';
}

function ceuRoda(d,ang){
  const c=180,R0=172,R1=146,RP=122;
  const ref=ang?ang.asc:0; /* com ascendente, ele fica à esquerda; sem, 0° de Áries */
  const P=(l,r)=>{const a=(180+(l-ref))*Math.PI/180;return [c+r*Math.cos(a),c-r*Math.sin(a)];};
  const f=n=>n.toFixed(1);
  let g=`<circle cx="${c}" cy="${c}" r="${R0}" fill="var(--folha)" stroke="var(--tinta)" stroke-width="1.6"/><circle cx="${c}" cy="${c}" r="${R1}" fill="var(--fundo)" stroke="var(--tinta)" stroke-width="1"/><circle cx="${c}" cy="${c}" r="58" fill="none" stroke="var(--linha)" stroke-width=".8"/>`;
  for(let i=0;i<12;i++){
    const [x1,y1]=P(i*30,R0),[x2,y2]=P(i*30,R1),[tx,ty]=P(i*30+15,(R0+R1)/2);
    g+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="var(--tinta)" stroke-width="1"/>`;
    g+=`<text x="${f(tx)}" y="${f(ty+6)}" text-anchor="middle" font-size="17" fill="var(--acento)" class="ceu-g"><title>${CEU_SIGNOS[i][0]} · ${CEU_SIGNOS[i][1]}</title>${CEU_SIGNOS[i][2]}${TXT}</text>`;
    for(let k=5;k<30;k+=5){const [a1,b1]=P(i*30+k,R1),[a2,b2]=P(i*30+k,R1+(k%10?4:7));g+=`<line x1="${f(a1)}" y1="${f(b1)}" x2="${f(a2)}" y2="${f(b2)}" stroke="var(--linha)" stroke-width=".8"/>`;}
  }
  if(ang&&ang.cus){
    ang.cus.forEach((l,i)=>{const [x1,y1]=P(l,62),[x2,y2]=P(l,R1);
      g+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="var(--linha)" stroke-width="${i%3?.7:1.1}"/>`;
      const meio=l+n360(ang.cus[(i+1)%12]-l)/2,[tx,ty]=P(meio,67);
      g+=`<text x="${f(tx)}" y="${f(ty+3)}" text-anchor="middle" font-size="8.5" fill="var(--suave)" font-family="EB Garamond,Georgia,serif" class="ceu-casa-n"><title>Casa ${ROMANO[i]} · ${CEU_TOPOI[i][1]}</title>${ROMANO[i]}</text>`;});
  }
  if(ang){
    const eixo=(l,rot)=>{const [x1,y1]=P(l,R1),[x2,y2]=P(l+180,R1),[tx,ty]=P(l,R0+11);
      return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="var(--ouro)" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${f(tx)}" y="${f(ty+4)}" text-anchor="middle" font-size="10" fill="var(--ouro)" font-family="EB Garamond,Georgia,serif">${rot}</text>`;};
    g+=eixo(ang.asc,'ASC')+eixo(ang.mc,'MC');
  }
  /* planetas: os próximos entre si descem um degrau para não se sobreporem */
  const ord=d.pl.slice().sort((a,b)=>a.lon-b.lon),niveis=[];
  ord.forEach(p=>{let n=0;while(n<3&&niveis.some(q=>q.n===n&&Math.abs(((p.lon-q.lon+540)%360)-180)<12))n++;niveis.push({n,lon:p.lon,p});});
  const sel=S.ceuSel,mini=ceuOkhemaPos(c,c,56);let ligacao='',halos='';
  niveis.forEach(({n,p})=>{
    const r=RP-n*24,[x,y]=P(p.lon,r),[a1,b1]=P(p.lon,R1),[a2,b2]=P(p.lon,R1-6);
    const sp=ceuSpaira(p.nome),on=!!(sp&&sp.id===sel);
    g+=`<line x1="${f(a1)}" y1="${f(b1)}" x2="${f(a2)}" y2="${f(b2)}" stroke="${on?'var(--ouro)':'var(--tinta)'}" stroke-width="${on?2.6:1.6}"/>`;
    if(on){const [mx,my]=mini.P(sp.s.pos);
      ligacao=`<line class="ligacao" x1="${f(mx)}" y1="${f(my)}" x2="${f(x)}" y2="${f(y)}" stroke="var(--ouro)" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      halos=`<circle class="halo" cx="${f(x)}" cy="${f(y)}" r="17" fill="var(--ouro)"/>`;}
    g+=`<g class="ceu-pl${on?' on':''}" data-act="ceu-sel" data-sp="${sp?sp.id:''}" role="button" tabindex="0" aria-pressed="${on}"><circle cx="${f(x)}" cy="${f(y)}" r="12.5" fill="${on?'var(--ouro)':'var(--creme)'}" stroke="${p.retro?'var(--acento)':'var(--tinta)'}" stroke-width="1.2"${p.retro?' stroke-dasharray="2.5 2"':''}/><text x="${f(x)}" y="${f(y+5.5)}" text-anchor="middle" font-size="16" fill="var(--tinta)" style="font-family:var(--f-grego)"><title>${p.nome} · ${ceuSigno(p.lon)[0]} ${ceuGrau(p.lon)}${p.retro?' · retrógrado':''}</title>${esc(ceuVogal(p))}</text></g>`;
  });
  /* o brilho e a linha ficam por baixo dos discos, mas por cima dos anéis */
  const marca=g.indexOf('<g class="ceu-pl');
  g=g.slice(0,marca)+ligacao+halos+g.slice(marca);
  g+=ceuOkhema(c,c,56,sel);
  return `<svg class="ceu-roda" viewBox="-16 -16 392 392" role="img" aria-label="Roda do zodíaco com os sete planetas">${g}</svg>`;
}

function ceuCasasHtml(d,ang){
  const sis=ceuSistema();
  const linhas=ang.cus.map((l,i)=>{const sg=ceuSigno(l),t=CEU_TOPOI[i];
    const pls=d.pl.filter(p=>ceuCasaDe(p.lon,ang.cus)===i).map(p=>{const sp=ceuSpaira(p.nome);
      return `<a href="${sp?'#spaira-'+sp.id:'#ceu'}" class="ceu-casa-pl${p.nome===t[2]?' alegria':''}" title="${esc(p.nome)}${p.nome===t[2]?' · em alegria':''}"><span class="vogal">${esc(ceuVogal(p))}</span></a>`;}).join('');
    return `<tr><td class="num">${ROMANO[i]}</td><td><span class="gr">${esc(t[0])}</span> <span class="suave">${esc(t[1])}</span></td><td><span class="ceu-g">${sg[2]}${TXT}</span> ${ceuGrau(l)}</td><td class="suave">${t[2]?esc(t[2]):''}</td><td>${pls}</td></tr>`;}).join('');
  return `<section class="secao ceu-casas"><h3>As doze casas</h3>
    <div class="barra"><label for="ceu-sis" class="nota-campo">Sistema</label><select id="ceu-sis">${Object.entries(CEU_SISTEMAS).map(([k,v])=>`<option value="${k}"${k===sis?' selected':''}>${esc(v)}</option>`).join('')}</select></div>
    <p class="nota-campo">As casas dividem o céu a partir do horizonte deste lugar: o ascendente abre a primeira. Os nomes gregos são os dos lugares (τόποι) da astrologia helenística; a coluna "Alegria" diz o planeta que se alegra em cada casa, e o planeta que está na própria alegria aparece destacado.</p>
    <div class="rolagem"><table class="ceu-tab"><tr><th>Casa</th><th>Lugar</th><th>Início</th><th>Alegria</th><th>Agora</th></tr>${linhas}</table></div></section>`;
}
/* ---------- a página ---------- */
function ceuLegenda(d,ang){
  const id=S.ceuSel,s=id&&SPAIRAS[id];
  if(!s)return '<p class="nota-campo ceu-dica">Toque numa das sete spairas do Okhema, no centro, ou num planeta da roda: os dois se acendem juntos.</p>';
  const p=d.pl.find(x=>x.nome===s.planeta);if(!p)return '';
  const sg=ceuSigno(p.lon);
  return `<div class="ceu-escolha"><span class="vogal">${esc(s.rotulo)}</span><div><b>${esc(s.nome_proprio||'')}</b> · ${esc(s.planeta)} <span class="gr suave">${esc(p.gr)}</span><br>agora em ${esc(sg[0])} <span class="gr suave">${esc(sg[1])}</span> ${ceuGrau(p.lon)}${p.retro?' · retrógrado':''}${ang&&ang.cus?(()=>{const i=ceuCasaDe(p.lon,ang.cus),t=CEU_TOPOI[i];return `<br>na casa ${ROMANO[i]} · <span class="gr">${esc(t[0])}</span>, ${esc(t[1])}${t[2]===s.planeta?' · <b>em alegria</b>':''}`;})():''}<br><a href="#spaira-${id}">Abrir a spaira</a> · <button class="btn texto" data-act="ceu-sel" data-sp="">Apagar</button></div></div>`;
}
const fmtHora=dt=>dt.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const fmtDia=dt=>dt?dt.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'})+' · '+dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
function ceuConteudo(){
  if(!window.Astronomy)return '<p class="vazio">Não foi possível carregar o cálculo do céu neste aparelho.</p>';
  const date=S.ceuData?new Date(S.ceuData):new Date(),d=ceuPosicoes(date),loc=ceuLocal();
  const ang=loc?ceuAscMc(date,loc.lat,loc.lon):null;
  if(ang)ang.cus=ceuCuspides(ang,ceuSistema());
  const casaDe=p=>ang?ceuCasaDe(p.lon,ang.cus):-1;
  const linhas=d.pl.map(p=>{const sg=ceuSigno(p.lon),sp=ceuSpaira(p.nome);
    return `<tr${sp&&sp.id===S.ceuSel?' class="on"':''}><td><a href="${sp?'#spaira-'+sp.id:'#ceu'}"><span class="vogal">${esc(ceuVogal(p))}</span> ${esc(p.nome)} <span class="gr suave">${esc(p.gr)}</span></a></td><td><span class="ceu-g">${sg[2]}${TXT}</span> ${esc(sg[0])} <span class="gr suave">${esc(sg[1])}</span></td><td class="num">${ceuGrau(p.lon)}${p.retro?' <b class="retro" title="retrógrado">℞</b>':''}</td>${ang?`<td class="num" title="${esc(CEU_TOPOI[casaDe(p)][1])}">${ROMANO[casaDe(p)]}</td>`:''}</tr>`;}).join('');
  const angL=ang?['asc','mc'].map(k=>{const sg=ceuSigno(ang[k]);return `<tr><td>${k==='asc'?'Ascendente':'Meio do Céu'}</td><td><span class="ceu-g">${sg[2]}${TXT}</span> ${esc(sg[0])} <span class="gr suave">${esc(sg[1])}</span></td><td class="num">${ceuGrau(ang[k])}</td><td></td></tr>`;}).join(''):'';
  const casasHtml=ang?ceuCasasHtml(d,ang):'';
  return `<p class="ceu-quando">${S.ceuData?'Céu de':'Agora,'} ${esc(fmtHora(date))}${S.ceuData?'':' · atualiza a cada minuto'}</p>
    <div class="ceu-grade"><div class="ceu-col">${ceuRoda(d,ang)}${ceuLegenda(d,ang)}</div>
      <div class="ceu-lado"><div class="rolagem"><table class="ceu-tab"><tr><th>Planeta</th><th>Signo</th><th>Grau</th>${ang?'<th>Casa</th>':''}</tr>${linhas}${angL}</table></div>
        <div class="ceu-lua"><b>${esc(ceuNomeFase(d.fase))}</b> · ${Math.round(d.ilum*100)}% iluminada<br>Próxima lua nova: ${esc(fmtDia(d.nova))}<br>Próxima lua cheia: ${esc(fmtDia(d.cheia))}</div>
      </div></div>${casasHtml}`;
}
function vCeu(){
  const loc=ceuLocal();
  const valor=S.ceuData?new Date(S.ceuData-new Date(S.ceuData).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
  return `<section class="pagina"><h2>Céu</h2>
    <p class="base-txt">Os sete planetas nos doze signos, calculados neste aparelho, sem internet. Zodíaco tropical, posições vistas da Terra. Cada planeta aparece pela vogal da sua spaira, e ℞ marca o retrógrado. Tocar numa spaira do Okhema, no centro, ou num planeta acende os dois.</p>
    <div class="barra"><label for="ceu-data" class="nota-campo">Outro momento</label><input type="datetime-local" id="ceu-data" value="${valor}"><button class="btn mini" data-act="ceu-ver">Ver</button>${S.ceuData?'<button class="btn mini forte" data-act="ceu-agora">Voltar para agora</button>':''}</div>
    <div id="ceu-conteudo">${ceuConteudo()}</div>
    <section class="secao"><h3>Ascendente e Meio do Céu</h3>
      ${loc?`<p class="nota-campo">Calculados para ${loc.lat.toFixed(2)}°, ${loc.lon.toFixed(2)}°. A localização fica guardada só neste aparelho.</p><div class="barra"><button class="btn mini" data-act="ceu-local">Atualizar localização</button><button class="btn mini" data-act="ceu-esquecer">Esquecer localização</button></div>`
        :`<p class="nota-campo">Dependem do lugar. Com a sua localização, a roda passa a ter o ascendente à esquerda e mostra o Meio do Céu. Ela fica guardada só neste aparelho, nunca vai para o banco.</p><div class="barra"><button class="btn mini forte" data-act="ceu-local">Usar minha localização</button></div>`}
    </section></section>`;
}
function ceuPedirLocal(){
  if(!navigator.geolocation){toast('Este aparelho não informa a localização.');return;}
  navigator.geolocation.getCurrentPosition(pos=>{
    try{localStorage.setItem(CEU_LOC_KEY,JSON.stringify({lat:pos.coords.latitude,lon:pos.coords.longitude}));}catch(e){}
    render();toast('Localização guardada neste aparelho.');
  },()=>toast('Sem permissão para a localização. Dá para liberar nas configurações do navegador.'),{timeout:15000,maximumAge:3600e3});
}
/* uma linha na spaira planetária: onde o seu planeta está agora */
function ceuNaSpaira(s){
  if(!window.Astronomy||s.tipo!=='vogal')return '';
  const d=ceuPosicoes(new Date());const p=d&&d.pl.find(x=>x.nome===s.planeta);if(!p)return '';
  const sg=ceuSigno(p.lon);
  return ` · <a href="#ceu" class="ceu-agora">agora em <span class="ceu-g">${sg[2]}${TXT}</span> ${esc(sg[0])} ${ceuGrau(p.lon)}${p.retro?' ℞':''}</a>`;
}
setInterval(()=>{if(S.view==='ceu'&&!S.ceuData&&document.visibilityState==='visible'){const el=document.getElementById('ceu-conteudo');if(el)el.innerHTML=ceuConteudo();}},60000);
