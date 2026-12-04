/* Shared motion system — every page. Respects prefers-reduced-motion. */
(function(){
  var d=document,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
  /* Animated headings: split into words */
  d.querySelectorAll('.sw,.reveal-words,.hero h1').forEach(function(el){
    var i=0;el.setAttribute('aria-label',el.textContent.trim());
    el.innerHTML=el.textContent.trim().split(/\s+/).map(function(w){return '<span class="w" aria-hidden="true"><span style="--i:'+(i++)+'">'+w+'</span></span>'}).join(' ');
  });
  /* Reveal on scroll (starts once the page loader has left) */
  var els=d.querySelectorAll('[data-anim],.sw,.reveal-words,.hero h1');
  function startReveal(){
    if('IntersectionObserver' in window&&!rm){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
      els.forEach(function(e){io.observe(e)});
    }else els.forEach(function(e){e.classList.add('in')});
  }
  var L=d.getElementById('ldr');
  if(L&&!L.classList.contains('done'))d.addEventListener('wena:ready',startReveal,{once:true});else startReveal();
  /* Parallax */
  var px=[].slice.call(d.querySelectorAll('[data-parallax]'));
  function par(){if(rm)return;var h=innerHeight;px.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>h)return;el.style.setProperty('--py',((r.top+r.height/2-h/2)*-parseFloat(el.dataset.parallax))+'px')})}
  addEventListener('scroll',par,{passive:true});par();
  if(!fine||rm)return;
  /* Hero cursor glow */
  d.querySelectorAll('.ab-hero,.hero').forEach(function(h){var g=h.querySelector('.ab-glow');if(!g)return;
    h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect();g.style.setProperty('--gx',(e.clientX-r.left)+'px');g.style.setProperty('--gy',(e.clientY-r.top)+'px')})});
  /* Spotlight following the cursor */
  d.querySelectorAll('.vcard,.cell,.step').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  /* Magnetic buttons */
  d.querySelectorAll('.mag,.actions .btn,.cta-band .btn').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+(e.clientX-r.left-r.width/2)*.18+'px,'+(e.clientY-r.top-r.height/2)*.25+'px)'});
    b.addEventListener('mouseleave',function(){b.style.transform=''});b.style.transition='transform .25s,background .25s,color .25s'});
  /* 3D tilt on photos and profile pages */
  d.querySelectorAll('.vis,.photo,.pv,.pcard .pt').forEach(function(t){var host=t.closest('.pcard')||t;
    host.addEventListener('mousemove',function(e){var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,k=t.classList.contains('pv')?5:12;
      t.style.transform='perspective(900px) rotateY('+(x-.5)*k+'deg) rotateX('+(.5-y)*k+'deg) scale(1.015)';t.style.setProperty('--mx',x*100+'%');t.style.setProperty('--my',y*100+'%')});
    host.addEventListener('mouseleave',function(){t.style.transform=''})});
})();
