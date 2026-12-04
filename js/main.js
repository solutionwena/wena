(function(){
  var d=document,hdr=d.querySelector('.hdr'),body=d.body;
  /* Page loader: shown at least ~0.65s, always removed on load (4s safety) */
  var ldr=d.getElementById('ldr');
  function hideL(){if(!ldr||ldr.classList.contains('done'))return;ldr.classList.add('done');setTimeout(function(){d.dispatchEvent(new Event('wena:ready'))},200)}
  function afterLoad(){setTimeout(hideL,Math.max(0,600-performance.now()))}
  if(!ldr)d.dispatchEvent(new Event('wena:ready'));
  else if(matchMedia('(prefers-reduced-motion:reduce)').matches)hideL();
  else{afterLoad();setTimeout(hideL,2500)}
  /* Header state on scroll */
  function onScroll(){
    var y=window.scrollY;
    if(hdr)hdr.classList.toggle('solid',y>40);
    var b=d.querySelector('.btt');if(b)b.classList.toggle('show',y>700);
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  /* Mobile menu */
  var mm=d.getElementById('mm'),bg=d.querySelector('.burger'),cl=d.querySelector('.mm-close');
  function menu(o){mm.classList.toggle('open',o);body.classList.toggle('lock',o);bg.setAttribute('aria-expanded',o);mm.setAttribute('aria-hidden',!o);if(o)cl.focus();else bg.focus()}
  if(mm&&bg){bg.addEventListener('click',function(){menu(true)});cl.addEventListener('click',function(){menu(false)});
    mm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'){menu(false);d.querySelectorAll('.nav li.open').forEach(function(l){l.classList.remove('open')})}})}
  /* Dropdowns (click/keyboard/touch) */
  d.querySelectorAll('.nav button.nl').forEach(function(b){
    b.addEventListener('click',function(){var li=b.parentNode,o=!li.classList.contains('open');
      d.querySelectorAll('.nav li.open').forEach(function(l){l.classList.remove('open')});
      li.classList.toggle('open',o);b.setAttribute('aria-expanded',o)})});
  d.addEventListener('click',function(e){if(!e.target.closest('.nav'))d.querySelectorAll('.nav li.open').forEach(function(l){l.classList.remove('open')})});
  /* Reveal on scroll */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    rv.forEach(function(el){io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});
  /* Back to top */
  var bt=d.querySelector('.btt');if(bt)bt.addEventListener('click',function(){window.scrollTo({top:0})});
  /* Contact form */
  var f=d.getElementById('contact-form'),T0=Date.now();
  if(f){
    var st=d.getElementById('form-status');
    var re=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function chk(fl){var i=fl.querySelector('input,select,textarea'),v=i.value.trim(),ok=true;
      if(i.required&&!v)ok=false;
      if(ok&&i.type==='email'&&!re.test(v))ok=false;
      fl.classList.toggle('bad',!ok);i.setAttribute('aria-invalid',!ok);return ok}
    f.querySelectorAll('.fld').forEach(function(fl){fl.querySelector('input,select,textarea').addEventListener('blur',function(){chk(fl)})});
    f.addEventListener('submit',function(e){
      e.preventDefault();var all=true,first=null;
      f.querySelectorAll('.fld').forEach(function(fl){if(!chk(fl)){all=false;first=first||fl}});
      st.className='status show';
      if(!all){st.textContent='Please correct the highlighted fields before sending.';first.querySelector('input,select,textarea').focus();return}
      var ep=f.getAttribute('data-endpoint');
      if(!ep){st.textContent='This form is not connected to a submission service yet.';return}
      var data={t:Date.now()-T0};new FormData(f).forEach(function(v,k){data[k]=v});
      var btn=f.querySelector('[type=submit]');btn.disabled=true;st.textContent='Sending…';
      fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||!j.ok)throw j.error||0;return j})})
        .then(function(){st.textContent='Thank you. Your message has been sent to the WENA team.';f.reset()})
        .catch(function(m){st.textContent=typeof m==='string'&&m?m:'Sorry, your message could not be sent. Please try again later.'})
        .then(function(){btn.disabled=false});
    });
  }
})();
