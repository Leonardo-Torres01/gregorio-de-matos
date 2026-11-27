{
const icones={
livro:'<path d="M3 5.5C3 4.7 3.7 4 4.5 4H10c1.1 0 2 .9 2 2v14c0-1.1-.9-2-2-2H3zM21 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v14c0-1.1.9-2 2-2h7z"/>',
igreja:'<path d="M12 2v4M10 4h4M5 21V11l7-5 7 5v10M10 21v-5h4v5M3 21h18"/>',
balanca:'<path d="M12 3v17M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 20h8"/>',
pena:'<path d="M20 4C11 4 5 10 4 20M20 4c0 8-6 12-12 12M15 9l-7 7"/>',
lampada:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
ampulheta:'<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',
brilho:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
pessoa:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6"/>',
estrela:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
duas:'<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',
cruz:'<path d="M12 2v20M6 8h12"/>',
navio:'<path d="M3 16l2 5h14l2-5zM12 3v13M12 4l7 9h-7M12 6l-5 7h5"/>',
check:'<path d="M5 12l5 5 9-10"/>',
lista:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'
};
const svgIcone=(nome,cor)=>{const escuro=cor==='#f5b800';return `<svg viewBox="0 0 24 24" fill="none" stroke="${escuro?'#2a2100':'#fff'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icones[nome]||icones.livro}</svg>`;};
let rolando=null;
function rolarAte(el,fim,margem=24){
  if(rolando)cancelAnimationFrame(rolando);
  const ini=window.scrollY;
  const alvo=Math.max(0,Math.min(el.getBoundingClientRect().top+ini-margem,document.documentElement.scrollHeight-innerHeight));
  const dist=alvo-ini;
  const dur=Math.min(1600,Math.max(700,Math.abs(dist)*0.9));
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
document.querySelector('.pilula').addEventListener('click',e=>{
  e.preventDefault();
  const alvo=document.getElementById('trabalho');
  rolarAte(alvo,()=>{const h=alvo.querySelector('.grupo h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}},0);
});
const textos=[...document.querySelectorAll('.texto')];
const colunas=[];
textos.forEach(t=>{
  const cab=document.createElement('div');cab.className='tcab';
  cab.innerHTML='<h3></h3><p></p>';
  cab.querySelector('h3').textContent=t.dataset.titulo;
  cab.querySelector('p').textContent=t.dataset.sub;
  t.prepend(cab);
  const v=document.createElement('a');v.className='voltar';v.href='#';v.textContent='Voltar ao quadro';
  t.append(v);
  let col=colunas.find(c=>c.nome===t.dataset.col);
  if(!col){col={nome:t.dataset.col,itens:[]};colunas.push(col);}
  col.itens.push(t);
});
const trilho=document.getElementById('trilho');
const montar=copia=>{
  const jogo=document.createElement('div');jogo.className='jogo';
  if(copia)jogo.setAttribute('aria-hidden','true');
  colunas.forEach(c=>{
    const div=document.createElement('div');div.className='coluna';
    const h=document.createElement('h2');h.textContent=c.nome;div.append(h);
    c.itens.forEach(t=>{
      const b=document.createElement('button');b.type='button';b.className='card';
      if(copia)b.tabIndex=-1;
      b.innerHTML='<span class="ctit"></span><span class="cmais" aria-hidden="true">···</span><span class="csub"></span>'+(t.dataset.tag?'<span class="tags"><span class="tag l"></span></span>':'');
      b.querySelector('.ctit').textContent=t.dataset.titulo;
      b.querySelector('.csub').textContent=t.dataset.sub;
      if(t.dataset.tag)b.querySelector('.tag.l').textContent=t.dataset.tag;
      b.setAttribute('aria-label','Ir para o texto: '+t.dataset.titulo);
      b.addEventListener('click',()=>{
        rolarAte(t,()=>{t.classList.remove('alvo');void t.offsetWidth;t.classList.add('alvo');});
      });
      div.append(b);
    });
    jogo.append(div);
  });
  return jogo;
};
trilho.append(montar(false),montar(true));
const faixa=document.querySelector('.faixa');
let x=0,pausa=false,foco=false,arr=null,bloquearClique=false,ult=performance.now();
const passo=t=>{
  const dt=Math.min(64,t-ult);ult=t;
  const meio=trilho.scrollWidth/2;
  if(!pausa&&!foco&&!arr)x-=dt*0.045;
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
document.querySelectorAll('.voltar').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();rolarAte(document.querySelector('.heroi'),null,0);}));
}
