
  // EU stars
  (function(){
    var g=document.getElementById('stars');if(!g)return;var cx=36,cy=24,r=14;
    for(var i=0;i<12;i++){
      var a=i*Math.PI/6, x=cx+r*Math.sin(a), y=cy-r*Math.cos(a), pts=[];
      for(var k=0;k<10;k++){var rr=k%2?1.1:2.7,t=k*Math.PI/5; pts.push((x+rr*Math.sin(t)).toFixed(2)+','+(y-rr*Math.cos(t)).toFixed(2));}
      var p=document.createElementNS('http://www.w3.org/2000/svg','polygon');p.setAttribute('points',pts.join(' '));g.appendChild(p);
    }
  })();
  document.getElementById('y').textContent=new Date().getFullYear();

  // header border on scroll
  var hd=document.querySelector('header');
  addEventListener('scroll',function(){hd.classList.toggle('scrolled',scrollY>10)},{passive:true});

  // mobile menu
  var bt=document.querySelector('.burger'),mn=document.getElementById('menu');
  bt.addEventListener('click',function(){var o=mn.classList.toggle('open');bt.setAttribute('aria-expanded',o)});
  mn.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mn.classList.remove('open');bt.setAttribute('aria-expanded',false)})});

  // reveal on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

// news filter
document.querySelectorAll('.filters button').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.filters button').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');var c=b.dataset.cat;
    document.querySelectorAll('.post').forEach(function(p){p.style.display=(c==='all'||p.dataset.cat===c)?'':'none'});
  });
});
// contact form -> opens e-mail app (works on any static hosting)
var f=document.getElementById('contact-form');
if(f){f.addEventListener('submit',function(e){
  e.preventDefault();
  var d=new FormData(f),to=f.dataset.to;
  var body='Name: '+d.get('name')+'\nE-mail: '+d.get('email')+'\n\n'+d.get('message');
  location.href='mailto:'+to+'?subject='+encodeURIComponent(d.get('subject')||'SustainaKit enquiry')+'&body='+encodeURIComponent(body);
  document.getElementById('form-note').textContent='Your e-mail app should open now with the message ready to send.';
});}

// count-up animation for the stats band
(function(){
  var els=document.querySelectorAll('.stat b');if(!els.length||!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function run(el){
    var orig=el.textContent, parts=orig.split(/(\d+)/), nums=[];
    parts.forEach(function(p,i){if(/^\d+$/.test(p))nums.push(i)});
    if(!nums.length)return;
    var t0=null,dur=1800;
    function frame(t){
      if(!t0)t0=t;var k=Math.min((t-t0)/dur,1),e=1-Math.pow(1-k,3);
      el.textContent=parts.map(function(p,i){return nums.indexOf(i)>-1?Math.round(+p*e):p}).join('');
      if(k<1)requestAnimationFrame(frame);else el.textContent=orig;
    }
    requestAnimationFrame(frame);
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){run(x.target);io.unobserve(x.target)}})},{threshold:.5});
  els.forEach(function(el){el.style.fontVariantNumeric='tabular-nums';io.observe(el)});
})();

// share buttons
document.querySelectorAll('[data-share]').forEach(function(box){
  var url=location.href.split('#')[0], title=document.title.replace(/ – SustainaKit$/,'')+' – SustainaKit', u=encodeURIComponent(url), t=encodeURIComponent(title);
  var links={facebook:'https://www.facebook.com/sharer/sharer.php?u='+u,
    linkedin:'https://www.linkedin.com/sharing/share-offsite/?url='+u,
    whatsapp:'https://wa.me/?text='+t+'%20'+u,
    x:'https://twitter.com/intent/tweet?text='+t+'&url='+u,
    email:'mailto:?subject='+t+'&body='+t+'%0A'+u};
  box.querySelectorAll('a[data-net]').forEach(function(a){a.href=links[a.dataset.net]});
  var cp=box.querySelector('[data-net="copy"]');
  if(cp)cp.addEventListener('click',function(){
    var done=function(){cp.classList.add('ok');setTimeout(function(){cp.classList.remove('ok')},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,function(){prompt('Copy this link:',url)})}else{prompt('Copy this link:',url)}
  });
  var nv=box.querySelector('[data-net="native"]');
  if(nv&&navigator.share){nv.hidden=false;nv.addEventListener('click',function(){navigator.share({title:title,url:url}).catch(function(){})})}
});

// back to top
(function(){
  var b=document.createElement('button');b.type='button';b.className='to-top';b.setAttribute('aria-label','Back to top');
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  var on=false;function chk(){var s=scrollY>innerHeight*0.8;if(s!==on){on=s;b.classList.toggle('show',s)}}
  addEventListener('scroll',chk,{passive:true});chk();
  b.addEventListener('click',function(){var r=matchMedia('(prefers-reduced-motion: reduce)').matches;scrollTo({top:0,behavior:r?'auto':'smooth'})});
})();

// home page: the labels around the logo open a pop-up; it closes with ×, Esc or a click outside
document.querySelectorAll('[data-pop]').forEach(function(b){
  var d=document.getElementById(b.dataset.pop);
  if(!d||!d.showModal)return;
  b.addEventListener('click',function(){d.showModal()});
  d.querySelector('.pop-x').addEventListener('click',function(){d.close()});
  d.addEventListener('click',function(e){
    if(e.target!==d)return;
    var r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
});
