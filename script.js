(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// card tilt
document.querySelectorAll('.shot').forEach(function(c){
  c.addEventListener('pointermove',function(e){if(reduce)return;var r=c.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='rotateY('+(x*16)+'deg) rotateX('+(-y*16)+'deg)'});
  c.addEventListener('pointerleave',function(){c.style.transform=''});
});
if(!window.THREE)return;
var canvas=document.getElementById('stage');
var renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.set(0,0,9);
var accents=[[0xb8a9ff,0xff7a90],[0x38c8ff,0x7aa8ff],[0xf0a94a,0xff7a5a]];
var cur=accents[0].map(function(h){return new THREE.Color(h)}),tgt=[new THREE.Color(),new THREE.Color()];
var group=new THREE.Group();scene.add(group);
var panels=[];
for(var i=0;i<5;i++){
  var g=new THREE.PlaneGeometry(4.2,2.8);
  var m=new THREE.MeshBasicMaterial({color:0xb8a9ff,transparent:true,opacity:.1,side:THREE.DoubleSide});
  var mesh=new THREE.Mesh(g,m);
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:0xb8a9ff,transparent:true,opacity:.9})));
  for(var b=0;b<3;b++){var w=1.2+b*.5;var bar=new THREE.Mesh(new THREE.PlaneGeometry(w,.14),new THREE.MeshBasicMaterial({color:0xb8a9ff,transparent:true,opacity:.55}));bar.position.set(-1.4+w/2,.8-b*.35,.01);mesh.add(bar)}
  group.add(mesh);panels.push(mesh);
}
var knot=new THREE.Mesh(new THREE.TorusKnotGeometry(.5,.16,120,16),new THREE.MeshBasicMaterial({color:0xff7a90,wireframe:true}));knot.position.set(2.6,1.6,1.5);scene.add(knot);
var ico=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,1),new THREE.MeshBasicMaterial({color:0xb8a9ff,wireframe:true}));ico.position.set(-3,-1.6,1);scene.add(ico);
var ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,.015,8,120),new THREE.MeshBasicMaterial({color:0xb8a9ff,transparent:true,opacity:.6}));group.add(ring);
var N=400,pos=new Float32Array(N*3);for(var j=0;j<N*3;j++)pos[j]=(Math.random()-.5)*26;
var pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
var pm=new THREE.PointsMaterial({color:0xb8a9ff,size:.04,transparent:true,opacity:.7});
var pts=new THREE.Points(pg,pm);scene.add(pts);
function resize(){var w=innerWidth,h=innerHeight,n=w<700;renderer.setSize(w,h,false);camera.aspect=w/h;group.position.set(n?0:2.2,n?-1.6:0,0);group.scale.setScalar(n?.7:1);camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
var mx=0,my=0,tx=0,ty=0,sp=0,tsp=0;
addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function onScroll(){var max=document.documentElement.scrollHeight-innerHeight;tsp=max>0?scrollY/max:0}
addEventListener('scroll',onScroll,{passive:true});onScroll();
// accent follows what is on screen
var set=function(k){tgt[0].setHex(accents[k][0]);tgt[1].setHex(accents[k][1])};set(0);
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(+e.target.dataset.accent)})},{rootMargin:'-45% 0px -45% 0px'});
document.querySelectorAll('[data-accent]').forEach(function(s){io.observe(s)});
var clock=new THREE.Clock();
function frame(){
  var t=clock.getElapsedTime();
  tx+=(mx-tx)*.05;ty+=(my-ty)*.05;sp+=(tsp-sp)*.06;
  cur[0].lerp(tgt[0],.05);cur[1].lerp(tgt[1],.05);
  var spread=.45+sp*2.4;
  panels.forEach(function(p,k){
    p.position.z=(k-2)*spread;p.position.y=Math.sin(t*.8+k)*.08;
    var c=cur[0];p.material.color.copy(c);p.children.forEach(function(ch){ch.material.color.copy(c)});
  });
  ring.material.color.copy(cur[1]);ring.rotation.x=1.2+Math.sin(t*.4)*.2;ring.rotation.z=t*.15;
  knot.material.color.copy(cur[1]);ico.material.color.copy(cur[0]);pm.color.copy(cur[0]);
  group.rotation.y=-.5+tx*.8+sp*Math.PI*2.2;group.rotation.x=.15+ty*.4;
  knot.rotation.x=t*.4;knot.rotation.y=t*.5;knot.position.y=1.6+Math.sin(t)*.2-sp*2;
  ico.rotation.y=t*.3;ico.rotation.x=t*.2;pts.rotation.y=t*.02+sp*.8;
  renderer.render(scene,camera);
  if(!reduce)requestAnimationFrame(frame);
}
if(reduce){frame();addEventListener('scroll',function(){cur[0].copy(tgt[0]);cur[1].copy(tgt[1]);frame()},{passive:true})}else frame();
})();
