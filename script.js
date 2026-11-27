/* marca as animações antes da página aparecer; o resto espera o HTML */
document.documentElement.classList.add('anim');
document.addEventListener('DOMContentLoaded',()=>{
const raiz=document.documentElement;
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouseFino=matchMedia('(hover: hover) and (pointer: fine)').matches;


/* ---------- rolagem suave ---------- */
let rolando=null;
function rolarAte(el,fim,margem=24){
  if(rolando)cancelAnimationFrame(rolando);
  const ini=window.scrollY;
  const alvo=Math.max(0,Math.min(el.getBoundingClientRect().top+ini-margem,document.documentElement.scrollHeight-innerHeight));
  const dist=alvo-ini;
  const dur=reduz?Math.min(700,Math.max(300,Math.abs(dist)*0.3)):Math.min(1600,Math.max(700,Math.abs(dist)*0.9));
  const t0=performance.now();
  const ease=p=>p<.5?4*p*p*p:1-((-2*p+2)**3)/2;
  const quadro=now=>{
    const p=Math.min(1,(now-t0)/dur);
    window.scrollTo(0,ini+dist*ease(p));
    if(p<1)rolando=requestAnimationFrame(quadro);else{rolando=null;if(fim)fim();}
  };
  rolando=requestAnimationFrame(quadro);
}
['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{if(rolando){cancelAnimationFrame(rolando);rolando=null;}},{passive:true}));
const piscar=t=>{t.classList.remove('alvo');void t.offsetWidth;t.classList.add('alvo');};
const irPara=t=>rolarAte(t,()=>piscar(t));

document.querySelector('.pilula').addEventListener('click',e=>{
  e.preventDefault();
  const alvo=document.getElementById('trabalho');
  rolarAte(alvo,()=>{const h=alvo.querySelector('.grupo h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}},0);
});
document.querySelectorAll('.folha').forEach(a=>a.addEventListener('click',e=>{
  const t=document.querySelector(a.getAttribute('href'));
  if(!t)return;
  e.preventDefault();irPara(t);
}));

/* ---------- numerais dos grupos ---------- */
document.querySelectorAll('.ghead h2').forEach(h=>{
  const n=h.firstChild;
  if(!n||n.nodeType!==3)return;
  const m=n.textContent.match(/^(\d+\.)\s/);
  if(!m)return;
  n.textContent=n.textContent.slice(m[0].length);
  const s=document.createElement('span');s.className='num';s.textContent=m[1];
  h.prepend(s,' ');
});

/* ---------- cabeçalhos dos textos + colunas do quadro ---------- */
const textos=[...document.querySelectorAll('.texto')];
const colunas=[];
const reNum=/^(\d+(?:\.\d+)*\.?)\s+/;
textos.forEach(t=>{
  const cab=document.createElement('div');cab.className='tcab';
  const h3=document.createElement('h3');
  const m=t.dataset.titulo.match(reNum);
  if(m){const n=document.createElement('span');n.className='n';n.textContent=m[1];h3.append(n,' '+t.dataset.titulo.slice(m[0].length));}
  else h3.textContent=t.dataset.titulo;
  const p=document.createElement('p');p.textContent=t.dataset.sub;
  cab.append(h3,p);
  t.prepend(cab);
  const v=document.createElement('a');v.className='voltar';v.href='#quadro';v.textContent='Voltar ao quadro';
  t.append(v);
  let col=colunas.find(c=>c.nome===t.dataset.col);
  if(!col){col={nome:t.dataset.col,itens:[]};colunas.push(col);}
  col.itens.push(t);
});

const giros=[-1.8,1.3,-.7,1.6,-1.2,.8,-1.5,.5,1.1,-.9,1.7,-.4,.9,-1.4];
const trilho=document.getElementById('trilho');
const montar=copia=>{
  const jogo=document.createElement('div');jogo.className='jogo';
  if(copia)jogo.setAttribute('aria-hidden','true');
  let k=0;
  colunas.forEach((c,ci)=>{
    const div=document.createElement('div');div.className='coluna rise';
    div.style.setProperty('--d',(ci%4)*90+'ms');
    const h=document.createElement('h2');h.textContent=c.nome;div.append(h);
    c.itens.forEach(t=>{
      const b=document.createElement('button');b.type='button';b.className='card';
      if(copia)b.tabIndex=-1;
      b.style.setProperty('--r',giros[k++%giros.length]+'deg');
      b.innerHTML='<span class="ctit"></span><span class="csub"></span>'+(t.dataset.tag?'<span class="tags"><span class="tag"></span></span>':'');
      b.querySelector('.ctit').textContent=t.dataset.titulo;
      b.querySelector('.csub').textContent=t.dataset.sub;
      if(t.dataset.tag)b.querySelector('.tag').textContent=t.dataset.tag;
      b.setAttribute('aria-label','Ir para o texto: '+t.dataset.titulo);
      b.addEventListener('click',()=>irPara(t));
      div.append(b);
    });
    jogo.append(div);
  });
  return jogo;
};
trilho.append(montar(false),montar(true));

/* ---------- o quadro desliza ---------- */
const faixa=document.querySelector('.faixa');
const vel=reduz?0.02:0.045;
let x=0,pausa=false,foco=false,arr=null,bloquearClique=false,ult=performance.now();
const passo=t=>{
  const dt=Math.min(64,t-ult);ult=t;
  const meio=trilho.scrollWidth/2;
  if(!pausa&&!foco&&!arr)x-=dt*vel;
  if(meio>0){while(x<=-meio)x+=meio;while(x>0)x-=meio;}
  trilho.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
  requestAnimationFrame(passo);
};
requestAnimationFrame(passo);
faixa.addEventListener('mouseenter',()=>{pausa=true});
faixa.addEventListener('mouseleave',()=>{pausa=false});
faixa.addEventListener('focusin',()=>{foco=true});
faixa.addEventListener('focusout',()=>{foco=false});
faixa.addEventListener('pointerdown',e=>{if(e.button!==0)return;arr={x0:e.clientX,xi:x,moveu:false,id:e.pointerId};});
faixa.addEventListener('pointermove',e=>{
  if(!arr||e.pointerId!==arr.id)return;
  const dx=e.clientX-arr.x0;
  if(!arr.moveu&&Math.abs(dx)>6){arr.moveu=true;faixa.classList.add('arrastando');try{faixa.setPointerCapture(e.pointerId)}catch(_){}}
  if(arr.moveu)x=arr.xi+dx;
});
const soltar=e=>{
  if(!arr||e.pointerId!==arr.id)return;
  if(arr.moveu){bloquearClique=true;setTimeout(()=>{bloquearClique=false},50);}
  faixa.classList.remove('arrastando');arr=null;
  if(e.pointerType!=='mouse')pausa=false;
};
faixa.addEventListener('pointerup',soltar);
faixa.addEventListener('pointercancel',soltar);
faixa.addEventListener('click',e=>{if(bloquearClique){e.stopPropagation();e.preventDefault();}},true);
const quadroEl=document.getElementById('quadro');
document.querySelectorAll('.voltar').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();rolarAte(quadroEl,null,0);}));

/* ---------- versos: máscara + família de rimas ---------- */
const esquema='ABBAABBACDECDE';
document.querySelectorAll('.poema').forEach(bq=>{
  let n=0;const versos=[];
  bq.querySelectorAll('p').forEach(p=>{
    const linhas=[[]];
    [...p.childNodes].forEach(nd=>{if(nd.nodeName==='BR')linhas.push([]);else linhas[linhas.length-1].push(nd);});
    p.textContent='';
    linhas.forEach(nodes=>{
      const txt=nodes.map(nd=>nd.textContent).join('');
      if(!txt.trim())return;
      const v=document.createElement('span');v.className='verso';
      const vi=document.createElement('span');vi.className='vi';
      const m=txt.match(/^(.*?)([A-Za-zÀ-ÖØ-öø-ÿ]+)([^A-Za-zÀ-ÖØ-öø-ÿ]*)$/);
      if(m){const r=document.createElement('span');r.className='rima';r.textContent=m[2];vi.append(m[1],r,m[3]);}
      else vi.textContent=txt;
      v.dataset.r=esquema[n]||'';
      v.style.setProperty('--i',n);
      v.append(vi);p.append(v);versos.push(v);n++;
    });
  });
  let fixa=null;
  const marcar=r=>{
    bq.classList.toggle('foco',!!r);
    versos.forEach(v=>v.classList.toggle('par',!!r&&v.dataset.r===r));
  };
  bq.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse')return;
    const v=e.target.closest('.verso');if(v)marcar(v.dataset.r);
  });
  bq.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')marcar(fixa);});
  bq.addEventListener('click',e=>{
    const v=e.target.closest('.verso');
    if(!v||!v.dataset.r)return;
    fixa=fixa===v.dataset.r?null:v.dataset.r;marcar(fixa);
  });
});

/* ---------- escansão sílaba por sílaba ---------- */
document.querySelectorAll('.esc').forEach(esc=>{
  const nos=[...esc.childNodes];esc.textContent='';let i=0;
  nos.forEach(nd=>{
    if(nd.nodeType===3){
      nd.textContent.split(/(\s*\/\s*)/).forEach(parte=>{
        if(!parte)return;
        const s=document.createElement('span');
        if(/^\s*\/\s*$/.test(parte))s.className='bar';
        else{s.className='sil';s.style.setProperty('--i',i++);}
        s.textContent=parte;esc.append(s);
      });
    }else{
      const s=document.createElement('span');s.className='sil forte';s.style.setProperty('--i',i++);
      s.append(nd);esc.append(s);
    }
  });
});

/* ---------- entradas ---------- */
const marcarRise=(sel,passoMs=0)=>document.querySelectorAll(sel).forEach((el,i)=>{el.classList.add('rise');if(passoMs)el.style.setProperty('--d',i*passoMs+'ms');});
document.querySelectorAll('.ghead').forEach(g=>[...g.children].forEach((el,i)=>{el.classList.add('rise');el.style.setProperty('--d',i*90+'ms');}));
marcarRise('.texto:not(.obra) .tcab, .texto:not(.obra) .corpo>*, .voltar, .obra .tcab, .obra .analise>*');
[['.marca',0],['.sub',360],['.pilula',460],['.dica',200]].forEach(([s,d])=>{const el=document.querySelector(s);if(el){el.classList.add('rise');el.style.setProperty('--d',d+'ms');}});

const alvosIO=document.querySelectorAll('.rise,.poema,.esc');
const observar=()=>{
  if(!('IntersectionObserver' in window)){alvosIO.forEach(el=>el.classList.add('in'));return;}
  const io=new IntersectionObserver(es=>es.forEach(en=>{
    if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
  }),{rootMargin:'0px 0px -8% 0px',threshold:.12});
  alvosIO.forEach(el=>io.observe(el));
};
let iniciado=false;
const iniciar=()=>{if(iniciado)return;iniciado=true;raiz.classList.add('pronto');observar();};
const fontes=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]):Promise.resolve();
fontes.then(()=>requestAnimationFrame(iniciar));
setTimeout(iniciar,1500);

/* ---------- folhas seguem o cursor ---------- */
const heroi=document.querySelector('.heroi');
const tilts=[...document.querySelectorAll('.tilt')];
if(!reduz&&mouseFino&&heroi){
  let ultimo=null,rafTilt=null;
  heroi.addEventListener('pointermove',e=>{
    ultimo=e;
    if(rafTilt)return;
    rafTilt=requestAnimationFrame(()=>{
      rafTilt=null;
      const r=heroi.getBoundingClientRect();
      const nx=(ultimo.clientX-r.left)/r.width-.5,ny=(ultimo.clientY-r.top)/r.height-.5;
      tilts.forEach((t,i)=>{const k=i?1.25:1;t.style.transform='perspective(1250px) rotateY('+(nx*18*k).toFixed(2)+'deg) rotateX('+(-ny*14*k).toFixed(2)+'deg)';});
    });
  });
  heroi.addEventListener('pointerleave',()=>tilts.forEach(t=>{t.style.transform='';}));
}

/* ---------- barra de leitura ---------- */
const barra=document.querySelector('.progresso span');
let agendado=false;
const medir=()=>{
  agendado=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  barra.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0).toFixed(4)+')';
};
addEventListener('scroll',()=>{if(!agendado){agendado=true;requestAnimationFrame(medir);}},{passive:true});
addEventListener('resize',medir);
medir();
});
