import fs from'fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',O=e.MAKEFUN_OUTPUT_DIR||'/output';
const V={e:'#VALUE!'},J={e:'#DIV/0!'},R={e:'#REF!'},Y={e:'#NAME?'},P={e:'#N/A'},Q={e:'#NUM!'},G={e:'#CIRC!'};
const isE=v=>v?.e;
const fin=x=>isFinite(x)?x:Q;
const NT=/^\s*([+-]?[\d.]+(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?+v:(m=>m&&m[1]==+m[1]?+m[1]/(m[2]?100:1):V)(NT.exec(v));
const toT=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!=0:/^(TRUE|FALSE)$/i.test(v)?/^TRUE/i.test(v):V;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{const z=t=>t[0]=='n'?0:t[0]=='s'?'':false;a=a??z(typeof b);b=b??z(typeof a);const d=rk(a)-rk(b);if(d)return d<0?-1:1;if(rk(a)==1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b)};
const at=s=>[s.charCodeAt()-64,+s.slice(1)];
function parse(s){
const TK=/\s*(?:([\d.]+)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z]\w*)|([<>][=>]?|[-+*/^&=(),%]))/g;
const t=[...s.matchAll(TK)];let i=0;
const op=v=>t[i]?.[5]==v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(t[i]?.[5]))a=['b',t[i++][5],a,n()];return a};
const pr=()=>{
const x=t[i++];
if(x[1]||x[2])return['l',x[1]?+x[1]:x[2].slice(1,-1)];
if(x[3]){const[p,q=p]=x[3].replace(/\$/g,'').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p==q]}
if(x[4]){const w=x[4];if(!op('('))return({TRUE:['l',true],FALSE:['l',false]}[w]||['m',w]);const a=[];for(i++;!op(')');op(',')&&i++)a.push(cm());i++;return['f',w,a]}
const e=cm();i++;return e};
const un=()=>op('-')||op('+')?['n',t[i++][5],un()]:pr();
const pc=()=>{let a=un();for(;op('%');i++)a=['p',0,a];return a};
const cm=['^','*/','+-','&','=<><=>='].reduce(bin,pc);
return cm()}
function workbook(text){
const cells={},refs=[];
for(const line of text.split('\n').filter(Boolean)){
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,f:ref};
if(s[0]=='='){x.a=parse(s.slice(1));refs.push(x)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?[\d.]+$/.test(s)?+s:s;
cells[r*32+c]=x}
const fs=Object.values(cells).filter(x=>x.a);
const wk=(n,f)=>n[0]=='g'?f(n):n[0]=='f'?n[2].forEach(a=>wk(a,f)):(n[2]&&wk(n[2],f),n[3]&&wk(n[3],f));
const D=fs.map(f=>{const s=new Set();wk(f.a,([,q,b])=>{if(b){const g=cells[q[1]*32+q[0]];if(g&&g.a)s.add(fs.indexOf(g))}else fs.forEach((g,i)=>{if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])s.add(i)})});return s});
fs.forEach((_,s)=>{const e=new Set(D[s]),q=[...e];while(q.length){const v=q.pop();for(const w of D[v])!e.has(w)&&e.add(w)&&q.push(w)}if(e.has(s))fs[s].circ=1})
const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(x.circ||!x.a)return x.circ?G:x.v;return x.v??=ev(x.a)??0};
const rect=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const look=(v,l,t)=>{let f=-1,k=-1;for(const x of l){k++;if(x==null||isE(x)||rk(x)!=rk(v))continue;const o=ord(x,v);if(!t&&!o)return k;if(t&&o*t>0)break;if(t)f=k}return f};
const gn=x=>{const v=toN(ev(x));return isE(v)?v:v|0};
const ck=(f,l,h)=>a=>a.length>=l&&a.length<=h?f(a):V;
const sd=(a,l)=>{if(!a.length||a.length>2)return V;const t=toT(ev(a[0]));if(isE(t))return t;const n=a.length==2?gn(a[1]):1;if(isE(n))return n;if(n<0)return V;if(!n)return'';return l?t.slice(0,n):t.slice(-n)};
const pt=(a,k)=>{if(a.length-1)return V;let n=gn(a[0]);if(isE(n))return n;if(n<61||n>2958465)return Q;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const ag=f=>a=>{const o=[];for(const n of a){const q=rect(n);for(const v of q?all(q):[toN(ev(n))]){if(isE(v))return v;typeof v=='number'&&o.push(v)}}return f(o)};
const sm=x=>x.reduce((s,v)=>s+v,0);
const H={
SUM:ag(x=>fin(sm(x))),
AVERAGE:ag(x=>x.length?fin(sm(x)/x.length):J),
MIN:ag(x=>x.length?Math.min(...x):0),
MAX:ag(x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))n+=typeof v=='number'}else{const v=ev(x);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&NT.test(v)}}return n},
IF:ck(a=>{const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},2,3),
VLOOKUP:ck(a=>{const v=ev(a[0]);if(isE(v))return v;if(v==null)return P;const q=rect(a[1]);if(!q)return V;const c=gn(a[2]);if(isE(c))return c;const p=toB(a[3]?ev(a[3]):true);if(isE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),+p);return k<0?P:get(q[0]+c-1,q[1]+k)},3,4),
INDEX:ck(a=>{const q=rect(a[0]);if(!q)return V;let r=gn(a[1]);if(isE(r))return r;let c=1;const[w,x,y,z]=q;if(a[2]){c=gn(a[2]);if(isE(c))return c}else if(x==z&&y>w)c=r,r=1;if(r<1||c<1)return V;if(r>z-x+1||c>y-w+1)return R;return get(w+c-1,x+r-1)},2,3),
MATCH:ck(a=>{const v=ev(a[0]);if(isE(v))return v;if(v==null)return P;const q=rect(a[1]);if(!q)return V;let t=1;if(a[2]){t=gn(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return P;const k=look(v,all(q),t);return k<0?P:k+1},2,3),
CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:ck(a=>{const t=toT(ev(a[0]));return isE(t)?t:t.length},1,1),
DATE:ck(a=>{const p=a.map(gn),e=p.find(isE);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return Q;const s=Date.UTC(y,m-1,1)/864e5+25568+d;return s<61||s>2958465?Q:s},3,3),
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
function ev(n){
const[k,a,b,c]=n;
if(k=='l')return a;
if(k=='g')return b?get(a[0],a[1]):V;
if(k=='m')return Y;
if(k=='n'){const v=ev(b);if(a=='+')return v;const x=toN(v);return isE(x)?x:-x||0}
if(k=='p'){const x=toN(ev(b));return isE(x)?x:x/100}
if(k=='f'){const f=H[a];return f?f(b):Y}
const x=ev(b),y=ev(c);
if(a=='&'){if(isE(x))return x;if(isE(y))return y;return toT(x)+toT(y)}
if('=<><=>='.includes(a)){if(isE(x))return x;if(isE(y))return y;const o=ord(x,y);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[a]}
const u=toN(x);if(isE(u))return u;const w=toN(y);if(isE(w))return w;
if(a!='/'&&a!='^')return fin(a=='+'?u+w:a=='-'?u-w:u*w);
if(a=='/')return w?fin(u/w):J;
if(!u)return w==0?Q:w<0?J:0;
const p=u**w;return isNaN(p)?Q:fin(p)}
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?'"'+v+'"':v+'';
return refs.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('')}
fs.readdirSync(I).forEach(id=>{const o=O+'/'+id;fs.mkdirSync(o,{recursive:!0});fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))})
