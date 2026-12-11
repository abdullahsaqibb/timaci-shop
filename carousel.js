const featuredSlides=[
{eyebrow:'THE KISKII CLUB',title:'Skip the<br><em>Kiskii questions.</em>',desc:'A little cheek. A lot of confidence. Meet the hoodie that says it without saying too much.',name:'Skip the Kiskii Questions',image:'/assets/hero-hoodie-plum.svg',alt:'Plum TIMACI hoodie with Skip the Kiskii chest design'},
{eyebrow:'A LITTLE SWEET',title:'Sweetness<br><em>with a side of sass.</em>',desc:'For the ones who know exactly what they came for. Make your everyday uniform mean more.',name:'I Said One Bite.',image:'/assets/hero-hoodie-cream.svg',alt:'Cream TIMACI hoodie with I Said One Bite chest design'},
{eyebrow:'THE 888 EDIT',title:'Find your<br><em>own balance.</em>',desc:'A thoughtful statement in a relaxed streetwear silhouette. Wear what matters to you.',name:'Balance / Infinity / Love',image:'/assets/hero-hoodie-rust.svg',alt:'Rust TIMACI hoodie with Balance Infinity Love chest design'},
{eyebrow:'THE EVERYDAY ICON',title:'Made to mean<br><em>more.</em>',desc:'Considered shape, soft structure, and the little details that make a piece yours.',name:'The TIMACI Hoodie',image:'/assets/hero-hoodie-black.svg',alt:'Black TIMACI hoodie with gold brand wordmark'}
];
const hero=document.querySelector('.hero');
if(hero){
 let current=0,timer;
 hero.innerHTML='<div class="hero-carousel" aria-label="Featured products">'+featuredSlides.map((s,i)=>'<article class="hero-slide '+(i===0?'active':'')+'" aria-hidden="'+(i!==0)+'"><img class="hero-photo" src="'+s.image+'" alt="'+s.alt+'" '+(i===0?'fetchpriority="high" loading="eager"':'loading="lazy"')+' decoding="async"><div class="hero-slide-copy"><div class="eyebrow">'+s.eyebrow+'</div><h1>'+s.title+'</h1><p>'+s.desc+'</p><a class="button button-light" href="#shop">SHOP FEATURED <span>↗</span></a><div class="hero-note">'+s.name.toUpperCase()+'</div></div></article>').join('')+'<div class="hero-controls"><div class="hero-dots">'+featuredSlides.map((s,i)=>'<button class="hero-dot '+(i===0?'active':'')+'" aria-label="Show featured product '+(i+1)+'" data-slide="'+i+'"></button>').join('')+'</div><div class="hero-count"><span id="heroCurrent">01</span> / 04</div><div class="hero-arrows"><button class="hero-arrow" id="heroPrev" aria-label="Previous featured product">‹</button><button class="hero-arrow" id="heroNext" aria-label="Next featured product">›</button></div></div></div>';
 const slides=[...hero.querySelectorAll('.hero-slide')],dots=[...hero.querySelectorAll('.hero-dot')];
 function show(n){current=(n+slides.length)%slides.length;slides.forEach((el,i)=>{el.classList.toggle('active',i===current);el.setAttribute('aria-hidden',i!==current)});dots.forEach((el,i)=>el.classList.toggle('active',i===current));hero.querySelector('#heroCurrent').textContent=String(current+1).padStart(2,'0');const img=slides[current].querySelector('img');if(img.loading==='lazy')img.loading='eager'}
 function restart(){clearInterval(timer);timer=setInterval(()=>show(current+1),6500)}
 dots.forEach(b=>b.addEventListener('click',()=>{show(+b.dataset.slide);restart()}));
 hero.querySelector('#heroPrev').onclick=()=>{show(current-1);restart()};
 hero.querySelector('#heroNext').onclick=()=>{show(current+1);restart()};
 hero.addEventListener('mouseenter',()=>clearInterval(timer));hero.addEventListener('mouseleave',restart);
 restart();
}