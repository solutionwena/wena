/* Profile viewer (lightbox) */
(function(){
  var cs=[].slice.call(document.querySelectorAll('.pcard')),lb=document.getElementById('plb');if(!lb)return;
  var im=document.getElementById('plbi'),cp=document.getElementById('plbc'),cur=0,last=null;
  function show(i){cur=(i+cs.length)%cs.length;var s=cs[cur].querySelector('img');im.src=s.src;im.alt=s.alt;cp.textContent=(cur+1)+' / '+cs.length;lb.hidden=false;document.body.classList.add('lock')}
  function hide(){lb.hidden=true;document.body.classList.remove('lock');if(last)last.focus()}
  cs.forEach(function(c,i){c.addEventListener('click',function(){last=c;show(i);lb.querySelector('.x').focus()})});
  lb.querySelector('.x').onclick=hide;lb.querySelector('.pv').onclick=function(){show(cur-1)};lb.querySelector('.nx').onclick=function(){show(cur+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)hide()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
})();
