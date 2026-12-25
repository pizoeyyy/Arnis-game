// Shared noise and the late afternoon sky.
const World=(()=>{
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},sm=t=>t*t*(3-2*t);
function ns(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h3(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r}
const fbm=(x,y,z)=>ns(x,y,z)*.55+ns(x*2.1,y*2.1,z*2.1)*.28+ns(x*4.3,y*4.3,z*4.3)*.17;
const FOG=new THREE.Color('#f7b98a');
const GL=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}`;
const mesh=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=!!o.c;q.receiveShadow=!!o.r;return q};
function sky(){return mesh(new THREE.SphereGeometry(180,32,20),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${GL}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(1.,.70,.45),vec3(.96,.49,.42),smoothstep(0.,.13,y));c=mix(c,vec3(.42,.38,.58),smoothstep(.1,.38,y));c=mix(c,vec3(.13,.22,.42),smoothstep(.32,.85,y));float s=max(dot(v,normalize(vec3(-.42,.07,-1.))),0.);c+=vec3(1.,.62,.28)*(pow(s,9.)*.35+pow(s,260.)*.8);vec2 p=v.xz/(y+.16);float k=smoothstep(.5,.82,fb(p*vec2(.9,2.6)+3.))*smoothstep(.02,.16,y);c=mix(c,mix(vec3(1.,.74,.55),vec3(.55,.36,.5),smoothstep(.05,.5,y)),k*.75);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))}
// many meshes that share a material become one: list of [geometry, matrix?, extra attributes?]
function fuse(list){const names=Object.keys(list[0][0].attributes),A={},I=[];let n=0;for(const k of names)A[k]=[];
 for(const [g,mt] of list){const N=g.attributes.position.count,v=new THREE.Vector3(),nm=mt&&new THREE.Matrix3().getNormalMatrix(mt);
  for(const k of names){const a=g.attributes[k],o=A[k];if(mt&&(k==='position'||k==='normal'))for(let i=0;i<N;i++){v.fromBufferAttribute(a,i);k==='normal'?v.applyMatrix3(nm).normalize():v.applyMatrix4(mt);o.push(v.x,v.y,v.z)}else for(let i=0;i<a.array.length;i++)o.push(a.array[i])}
  if(g.index)for(const i of g.index.array)I.push(i+n);else for(let i=0;i<N;i++)I.push(i+n);n+=N}
 const G=new THREE.BufferGeometry();G.setIndex(I);for(const k of names){const a=list[0][0].attributes[k];G.setAttribute(k,new THREE.BufferAttribute(new a.array.constructor(A[k]),a.itemSize))}return G}
return{ns,fbm,sky,FOG,fuse}})();
