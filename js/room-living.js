// --- START OF FILE room-living.js ---

function buildLivingRoom() {
    // Canlı_Oda.html ile birebir 1:1 boyut (10.67m x 6.0m x 11.0m, tam 16:9)
    const xMin = 6.2, zMin = 10.0;
    const W = 32 / 3; // 10.6667m
    const H = 6.0;
    const D = 11.0;
    const xMax = xMin + W;
    const zMax = zMin + D;
    const cx = xMin + W / 2;
    const cz = zMin + D / 2;
    const doorWorldX = 7.4, doorW = 1.8, doorH = 3.1;

    // Tam 16:9 offscreen WebGL yüz tuvali
    const W0 = 1344;
    const H0 = 756;

    const livingGroup = new THREE.Group();
    scene.add(livingGroup);
    roomGroups.EXTRA_ROOM_2 = livingGroup;

    // z=0 güney duvarı (canlı yüz), local +Z odaya bakar
    const livingRoot = new THREE.Group();
    livingRoot.position.set(cx, 0, zMax);
    livingRoot.rotation.y = Math.PI;
    livingGroup.add(livingRoot);

    const n3 = v => v.toFixed(3);
    const V2 = (a, b) => `vec2(${n3(a)},${n3(b)})`;

    function plasterMat(base, rx, ry) {
        const k = document.createElement('canvas');
        k.width = k.height = 256;
        const x = k.getContext('2d');
        x.fillStyle = base;
        x.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2600; i++) {
            x.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.045)';
            x.beginPath();
            x.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, Math.PI * 2);
            x.fill();
        }
        const t = new THREE.CanvasTexture(k);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rx, ry);
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide });
    }

    const sideMat = plasterMat('#8a6e70', 3, 2);
    const ceilMat = plasterMat('#6d5a5c', 3, 3);

    // Tavan ve yan duvarlar
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(cx, H, cz);
    livingGroup.add(ceil);
    wallOccluders.push(ceil);

    const wWest = new THREE.Mesh(new THREE.PlaneGeometry(D, H), sideMat);
    wWest.position.set(xMin, H / 2, cz);
    wWest.rotation.y = Math.PI / 2;
    livingGroup.add(wWest);
    wallOccluders.push(wWest);

    const wEast = new THREE.Mesh(new THREE.PlaneGeometry(D, H), sideMat);
    wEast.position.set(xMax, H / 2, cz);
    wEast.rotation.y = -Math.PI / 2;
    livingGroup.add(wEast);
    wallOccluders.push(wEast);

    // Kuzey duvarı (kapı x=7.4, z=10.0)
    const u0 = (doorWorldX - doorW / 2) - cx;
    const u1 = (doorWorldX + doorW / 2) - cx;
    buildWallWithDoorways(livingGroup, W, H, cx, zMin, 0, sideMat, [
        { u0: u0, u1: u1, h: doorH }
    ]);

    // Tavan lambası (housePowerOn ve oda görünürlüğüne otomatik bağlı)
    const baseLampIntensity = 1.0;
    const lamp = new THREE.PointLight(0xffe2d8, baseLampIntensity, 22);
    lamp.position.set(cx, H - 0.5, zMax - 4.0);
    scene.add(lamp);
    const lampEntry = { light: lamp, baseIntensity: baseLampIntensity };
    housePoweredLights.push(lampEntry);
    (roomLights.EXTRA_ROOM_2 = roomLights.EXTRA_ROOM_2 || []).push(lampEntry);
    addCeilingLamp(livingGroup, cx, H - 0.05, zMax - 4.0);

    // SRC görseli (base64.js veya gömülü JS dosyasından)
    const imgSrc = (typeof SRC !== 'undefined' && SRC) ? SRC : (window.SRC || '');
    if (!imgSrc || !imgSrc.startsWith('data:image')) {
        console.warn('room-living.js: SRC (base64) bulunamadı! SRC tanımlı dosyayı room-living.js öncesinde yükleyin.');
        return;
    }

    // ------------------------------------------------------------------
    // Offscreen WebGL Yüz Simülasyonu (1344x756 tam 16:9)
    // ------------------------------------------------------------------
    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = W0;
    faceCanvas.height = H0;
    const gl = faceCanvas.getContext('webgl', { preserveDrawingBuffer: false });
    if (!gl) {
        console.warn('room-living.js: WebGL konteksti açılamadı.');
        return;
    }

    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `precision highp float;
uniform sampler2D tex,wet;
uniform vec2 res,look,poke,drag,eyeP,pull,nose,lipU,lipL,chin;
uniform float dent,br,blink,mouth,pain,out_,nsq,tm;
uniform vec4 emo;
uniform vec3 wob,mk[4];
const vec2 IMG=vec2(1344.,756.);
float g(vec2 p,vec2 o,vec2 r){vec2 d=(p-o)/r;return exp(-dot(d,d));}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),
 c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+1.,vec2(127.1,311.7)))*43758.5);
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float M(vec2 p,vec2 o,vec2 r){return 1.-smoothstep(.55,1.75,length((p-o)/r));}
vec3 W(vec2 l){
 if(l.x<-195.||l.x>1539.||l.y<-95.||l.y>895.)return vec3(0.);
 return texture2D(wet,(l+vec2(200.,100.))/vec2(1744.,1000.)).rgb;
}
vec3 liquid(vec3 col,float v,float gx,float gy){
 float m=smoothstep(.19,.26,v),film=smoothstep(.02,.19,v)*(1.-m);
 float th=smoothstep(.2,.95,v);
 vec3 n=normalize(vec3(-gx*8.,-gy*8.,.42+.5*th));
 vec3 L1=normalize(vec3(-.45,-.65,.62)),H=normalize(L1+vec3(0.,0.,1.));
 float nh=max(0.,dot(n,H)),sp=pow(nh,260.)*2.2+pow(nh,40.)*.22;
 float fr=.02+.98*pow(1.-n.z,3.);
 float edge=m*(1.-smoothstep(.26,.5,v));
 float caus=pow(max(0.,dot(n.xy,vec2(.45,.72))),1.3)*(1.-edge*.5);
 vec3 env=mix(vec3(.28,.17,.18),vec3(.95,.93,.96),smoothstep(-.5,.8,-n.y));
 vec3 c=col*(1.04-.42*edge)+col*caus*.85+vec3(.16,.13,.13)*caus;
 c=mix(c,env,fr*.6);
 col*=1.-.1*film;col+=film*pow(nh,30.)*.3;
 return mix(col,c,m)+m*sp;}
vec3 T(vec2 p){return texture2D(tex,clamp(p/IMG,.001,.999)).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 sc=p,d=p-vec2(672.,400.);
 float body=1.-smoothstep(.45,1.15,length(d/vec2(650.,390.)));
 p-=d*vec2(.014,.026)*br*body;
 float hard=max(max(M(p,vec2(672.,408.),vec2(52.,46.)),M(p,vec2(672.,530.),vec2(85.,40.))),max(M(p,vec2(672.,635.),vec2(100.,48.)),M(p,vec2(672.,270.),vec2(80.,72.))));
 float soft=1.-.88*hard;
 float pk=g(p,poke,vec2(130.))*soft;
 p+=(p-poke)*dent*.38*pk;
 p-=drag*g(p,poke,vec2(160.))*soft;
 p-=pull*g(p,vec2(672.,270.),vec2(135.,115.));
 p.y+=pain*16.*(g(p,vec2(560.,215.),vec2(80.,60.))+g(p,vec2(784.,215.),vec2(80.,60.)));
 p.y+=pain*13.*g(p,vec2(672.,420.),vec2(75.,45.));
 p.x=672.+(p.x-672.)*(1.+pain*.16*g(p,vec2(672.,380.),vec2(100.,70.)));
 float cor=g(p,vec2(597.,522.),vec2(42.,36.))+g(p,vec2(747.,522.),vec2(42.,36.));
 p.y+=(17.*emo.x-15.*emo.z)*cor;
 p.y+=9.*emo.x*(g(p,vec2(555.,465.),vec2(80.,60.))+g(p,vec2(789.,465.),vec2(80.,60.)));
 p.y=525.+(p.y-525.)*(1.+.45*emo.y*g(p,vec2(672.,525.),vec2(100.,34.)));
 p.x=672.+(p.x-672.)/(1.+.18*emo.y*g(p,vec2(672.,420.),vec2(60.,35.)));
 p.y+=(-22.*emo.y+15.*emo.z)*g(p,vec2(672.,195.),vec2(55.,38.));
 p.y-=emo.z*11.*(g(p,vec2(575.,215.),vec2(48.,40.))+g(p,vec2(769.,215.),vec2(48.,40.)));
 p.y+=emo.w*20.*g(p,vec2(672.,188.),vec2(120.,42.));
 p.y=270.+(p.y-270.)/(1.+.14*emo.w*g(p,vec2(672.,270.),vec2(95.,85.)));
 p.y+=emo.z*sin(tm*31.)*2.6*g(p,vec2(672.,560.),vec2(80.,40.));
 {vec2 dv=p-wob.xy;float l=length(dv)+1.,a=wob.z;if(a<1.6)p+=dv/l*sin(l*.055-a*19.)*9.*exp(-a*3.)*exp(-l*l/52000.)*smoothstep(0.,40.,l);}
 float nm_=M(p,vec2(672.,408.),vec2(52.,46.));
 p-=nose*nm_;
 p=vec2(672.,412.)+(p-vec2(672.,412.))/(1.+vec2(.17,-.13)*nsq*nm_);
 p-=lipU*M(p,vec2(672.,500.),vec2(78.,21.));
 p-=lipL*M(p,vec2(672.,553.),vec2(78.,22.));
 p-=chin*M(p,vec2(672.,632.),vec2(105.,52.));
 float m=(p.x-672.)/90.,k=max(0.,1.-m*m);
 float gap=mouth*52.*pow(k,.7),ul=mouth*7.*k;
 float U=511.+19.*m*m,Lw=538.-8.*m*m,top=U-ul,bot=Lw+gap;
 float inm=step(abs(m),.999)*smoothstep(top-1.2,top+1.2,p.y)*(1.-smoothstep(bot-1.5,bot+1.5,p.y))*smoothstep(0.,.12,mouth);
 vec2 mp=p;
 if(p.y<(U+Lw)*.5)p.y+=ul*smoothstep(455.,max(456.,top),p.y);
 else{float sh=mix(gap,mouth*30.*exp(-pow((p.x-672.)/140.,2.)),smoothstep(bot,bot+70.,p.y));p.y-=sh*(1.-smoothstep(bot+40.,bot+180.,p.y));}
 p.x=672.+(p.x-672.)*(1.-br*.04*g(p,vec2(672.,425.),vec2(55.,30.)));
 vec2 ec=vec2(672.,270.);
 float er=length((p-ec)/vec2(68.,62.));
 float ir=length(p-ec-look);
 vec2 sp=p-look*(1.-smoothstep(30.,58.,ir))*(1.-smoothstep(.8,1.,er));
 sp=ec+(sp-ec)*(1.+.5*emo.w*(1.-smoothstep(12.,36.,ir))-.18*emo.x*(1.-smoothstep(12.,36.,ir)));
 vec3 col=T(sp);
 float cu=max(blink,.42*emo.y+.3*emo.z),cl=max(blink,.62*emo.x+.2*emo.y);
 if(er<1.08&&max(cu,cl)>.001&&out_<.02){
  float x=(p.x-ec.x)/70.,arch=sqrt(max(0.,1.-x*x));
  float top_=ec.y-66.*arch,bot_=ec.y+64.*arch,meet=ec.y+22.*arch;
  float up=mix(top_,meet,cu)+(emo.y*16.*(1.-abs(x))+emo.z*13.*x*x)*(1.-blink);
  float lo=mix(bot_,meet,cl)-emo.x*14.*arch*(1.-blink);
  float mm=max(1.-smoothstep(up-1.5,up+1.5,p.y),smoothstep(lo-1.5,lo+1.5,p.y));
  float kk=clamp((p.y-top_)/(bot_-top_+1.),0.,1.);
  vec3 lid=mix(T(vec2(p.x,130.+kk*45.))*(.93+.13*sin(kk*3.14)),T(vec2(672.,202.)),.25);
  lid*=1.-.32*max(exp(-pow((p.y-up)/3.,2.)),exp(-pow((p.y-lo)/3.,2.)));
  col=mix(col,lid,mm*(1.-smoothstep(.98,1.08,er)));
 }
 for(int i=0;i<4;i++)col*=mix(vec3(1.),vec3(1.07,.66,.66),mk[i].z*g(sc,mk[i].xy,vec2(34.)));
 float crease=exp(-pow((abs(sc.x-672.+(sc.y-180.)*.12*sign(sc.x-672.))-15.)/3.5,2.))*g(sc,vec2(672.,178.),vec2(60.,30.));
 col*=1.-.2*emo.y*crease;
 col*=mix(vec3(1.),vec3(1.07,.8,.8),emo.y*g(sc,vec2(672.,330.),vec2(260.,220.)));
 col*=mix(vec3(1.),vec3(1.1,.87,.9),emo.x*(g(sc,vec2(540.,440.),vec2(75.,48.))+g(sc,vec2(804.,440.),vec2(75.,48.))));
 float he=length((p-ec-vec2(0.,pain*4.))/vec2(68.,62.-pain*9.));
 float deep=clamp(length((p-ec-vec2(0.,12.))/vec2(62.,52.)),0.,1.);
 vec3 hole=mix(vec3(.13,.03,.06),vec3(.55,.24,.29),deep*deep*deep)+.12*g(p,ec+vec2(12.,34.),vec2(24.,7.));
 col=mix(col,hole*(.85+.3*nz(p*.09)),out_*(1.-smoothstep(.9,1.04,he)));
 if(inm>0.){
  float h=max(1.,bot-top),dp=clamp((mp.y-top)/h,0.,1.),x=mp.x-672.;
  vec3 cav=mix(vec3(.2,.05,.07),vec3(.06,.01,.02),smoothstep(0.,.45,dp)*(1.-.5*dp));
  float tr=length(vec2(x/52.,(mp.y-bot-3.)/(gap*.45+5.)));
  vec3 tg=vec3(.55,.2,.25)*(1.1-.5*tr)*(1.-.25*exp(-x*x/10.))+.25*g(mp,vec2(660.,bot-gap*.22),vec2(14.,4.));
  cav=mix(cav,tg,1.-smoothstep(.9,1.05,tr));
  float th=13.*mouth*pow(k,.35)*(1.-.18*step(26.,abs(x)));
  float tx_=abs(fract(x/15.)-.5)*2.;
  float teeth=(1.-smoothstep(th-1.5,th+.5,mp.y-top-2.+1.6*pow(tx_,6.)))*step(abs(x),56.);
  cav=mix(cav,vec3(.8,.72,.66)*(.55+.4*smoothstep(0.,th+1.,mp.y-top))*(1.-.3*pow(tx_,10.))*(1.-.35*abs(m)),teeth);
  cav*=.6+.4*smoothstep(0.,6.,min(mp.y-top,bot-mp.y));
  float sx=min(abs(x+37.-sin(dp*3.14)*3.),abs(x-43.+sin(dp*3.14)*2.));
  cav+=(1.-smoothstep(.3,1.5,sx*(1.+sin(dp*3.14))))*.35*smoothstep(.15,.4,mouth)*(1.-smoothstep(.6,.95,mouth));
  col=mix(col,cav,inm);
 }
 col*=1.-g(p,vec2(672.,455.)+nose,vec2(46.,13.))*min(.3,length(nose)/45.+nsq*.15);
 col*=1.-.17*dent*pk;
 col*=1.+.02*br*body;
 vec2 L=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec3 w0=W(L),wx=W(L+vec2(4.,0.))-W(L-vec2(4.,0.)),wy=W(L+vec2(0.,4.))-W(L-vec2(0.,4.));
 float far=clamp(length(eyeP-ec)/90.,0.,1.);
 col*=1.-.38*out_*g(L,eyeP+vec2(8.,22.+30.*far),vec2(66.,56.));
 float dry=1.-max(out_*(1.-smoothstep(.95,1.12,length((L-eyeP)/mix(vec2(68.,62.),vec2(72.),far)))),(1.-out_)*(1.-smoothstep(.9,1.08,er)));
 w0.rb*=dry;wx.rb*=dry;wy.rb*=dry;
 float wm=smoothstep(.2,.34,w0.r);
 col+=(T(sp-vec2(wx.r,wy.r)*75.)-T(sp))*wm*(1.-inm);
 col*=1.-.24*smoothstep(.14,.42,W(L-vec2(3.,7.)).r)*(1.-wm);
 col*=1.-.2*wm*(1.-smoothstep(.34,.62,w0.r));
 col=liquid(col,w0.r,wx.r,wy.r);
 float nm=smoothstep(.22,.36,w0.g);
 if(nm>0.){
  vec3 n=normalize(vec3(-wx.g*4.,-wy.g*4.,.5));
  float lit=max(0.,dot(n,normalize(vec3(-.4,-.6,.7))));
  float fib=nz(L*vec2(.22,.07))+.5*nz(L*.3);
  vec3 nc=mix(vec3(.42,.08,.12),vec3(.74,.38,.39),smoothstep(.45,1.,w0.g));
  nc=mix(nc,vec3(.55,.13,.17),smoothstep(.8,1.2,fib)*.45)*(.45+.65*lit)+pow(lit,24.)*.6;
  nc*=mix(.35,1.,smoothstep(8.,62.,length(L-ec-pull)));
  col=mix(col,nc,nm);
 }
 col=liquid(col,w0.b,wx.b,wy.b);
 gl_FragColor=vec4(col,1.);
}`;

    const mkShader = (k, src) => {
        const o = gl.createShader(k);
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, mkShader(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, mkShader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        console.warn('room-living.js shader link error:', gl.getProgramInfoLog(pr));
        return;
    }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, W0, H0);

    const ULOC = {};
    ['wet', 'res', 'look', 'poke', 'drag', 'pull', 'dent', 'br', 'blink', 'pain', 'out_', 'mouth', 'nsq',
     'tm', 'wob', 'mk[0]', 'emo', 'nose', 'lipU', 'lipL', 'chin', 'eyeP'
    ].forEach(n => { ULOC[n] = gl.getUniformLocation(pr, n); });

    const faceTex = gl.createTexture();
    const wtex = gl.createTexture();
    let imgReady = false;

    const srcImg = new Image();
    srcImg.onload = () => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, faceTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, srcImg);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, wtex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(ULOC.wet, 1);
        imgReady = true;
    };
    srcImg.src = imgSrc;

    // ------------------------------------------------------------------
    // Sıvı haritası & yüz fiziği
    // ------------------------------------------------------------------
    const mkCanvas = () => {
        const k = document.createElement('canvas');
        k.width = 872;
        k.height = 500;
        const x = k.getContext('2d');
        x.setTransform(0.5, 0, 0, 0.5, 100, 50);
        return [k, x];
    };
    const [mapC, mx] = mkCanvas();
    const [trailC, tx] = mkCanvas();
    const spr = ['255,0,0', '0,255,0', '0,0,255'].map(rgb => {
        const k = document.createElement('canvas');
        k.width = k.height = 64;
        const x = k.getContext('2d');
        const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, `rgba(${rgb},1)`);
        gr.addColorStop(0.3, `rgba(${rgb},.8)`);
        gr.addColorStop(1, `rgba(${rgb},0)`);
        x.fillStyle = gr;
        x.fillRect(0, 0, 64, 64);
        return k;
    });
    const stamp = (x, ch, px, py, r, a) => {
        x.globalAlpha = a;
        x.drawImage(spr[ch], px - r * 1.7, py - r * 1.7, r * 3.4, r * 3.4);
    };

    const E = [672, 270];
    let look = [0, 0], goal = [0, 0], idle = 0, nextLook = 1, nextBlink = 2.5, bs = -9, poke = [672, 400];
    let dent = 0, drag = [0, 0], dgoal = [0, 0], mode = null, downPt = [0, 0], eye = [672, 270], want = [672, 270], grab = [0, 0];
    let free = false, out = 0, pain = 0, nextDrop = 0, nextTear = 0, drops = [], ropes = [], wAcc = 0;
    const part = (x, y, rx, ry, k, d, max) => ({ x, y, rx, ry, k, d, max, o: [0, 0], v: [0, 0], t: [0, 0] });
    const P = [
        part(672, 408, 62, 52, 420, 13, 16),
        part(672, 500, 92, 24, 190, 9, 13),
        part(672, 554, 90, 27, 140, 8, 17),
        part(672, 632, 125, 60, 320, 24, 21)
    ];
    let sock = [672, 270], held = null, hover = null, open = 0, openV = 0, nsq = 0;
    let inHand = false, eyeTaken = false, wobX = 672, wobY = 400, wobT = 9, mi = 0, simTime = 0;
    const marks = new Float32Array(12);
    const emo = [0, 0, 0, 0];
    let hits = 0, pet = 0, hurt = 0, shock = 0, wasMode = null, petAt = null;
    const partAt = p => P.find((a, i) => Math.hypot((p[0] - a.x) / a.rx, (p[1] - a.y - (i > 1 ? open * 40 : 0)) / a.ry) < 1);

    function addDrop(x, y, kind) {
        drops.push({ x, y, kind, v: kind === 2 ? 20 : 4, r: kind === 1 ? 5 + Math.random() * 3 : 6 + Math.random() * 5, life: kind === 2 ? 1.6 : 9, x0: x, y0: y, ph: Math.random() * 9, tail: [] });
    }
    function build2DRopes() {
        const R = () => Math.random();
        ropes = [];
        const add = (ch, w, al, slack, snap, ax, ay, bx, by) => {
            const n = 16, pts = [];
            for (let i = 0; i <= n; i++) {
                const k = i / n;
                const x = E[0] + ax + (eye[0] + bx - (E[0] + ax)) * k;
                const y = E[1] + ay + (eye[1] + by - (E[1] + ay)) * k;
                pts.push({ x, y, px: x, py: y });
            }
            ropes.push({ pts, ch, w, al, slack, snap, oa: [ax, ay], ob: [bx, by], pa: true, pb: true, rest: 3, age: 0 });
        };
        add(1, 19, 1, 1.06, 340, 0, 6, 0, 0);
        for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; add(1, 4 + R() * 2, 0.75, 1.15 + R() * 0.35, 230 + R() * 110, s * (14 + R() * 30), R() * 30 - 10, s * (10 + R() * 30), R() * 30); }
        for (let i = 0; i < 5; i++) { const x = (R() - 0.5) * 110; add(2, 3 + R() * 4, 0.75, 1.2 + R() * 0.5, 110 + R() * 170, x, 34 + R() * 16, x * 0.8, 46 + R() * 14); }
    }
    function sim2DRope(r, dt) {
        const Q = r.pts, n = Q.length - 1, A = Q[0], B = Q[n];
        if (r.pa) { A.x = sock[0] + r.oa[0]; A.y = sock[1] + r.oa[1]; }
        if (r.pb) { B.x = eye[0] + r.ob[0]; B.y = eye[1] + r.ob[1]; }
        if (r.pa && r.pb) { const l = Math.hypot(B.x - A.x, B.y - A.y); r.rest = Math.max(3, l * r.slack / n, r.rest * (1 - dt * 0.25)); }
        for (let i = 0; i <= n; i++) {
            if ((i === 0 && r.pa) || (i === n && r.pb)) continue;
            const p = Q[i], vx = (p.x - p.px) * 0.95, vy = (p.y - p.py) * 0.95;
            p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 750 * dt * dt;
        }
        for (let it = 0; it < 6; it++) {
            for (let i = 0; i < n; i++) {
                const a = Q[i], b = Q[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
                const fa = i === 0 && r.pa ? 0 : 1, fb = i + 1 === n && r.pb ? 0 : 1;
                const k = (l - r.rest) / l / ((fa + fb) || 1);
                a.x += dx * k * fa; a.y += dy * k * fa; b.x -= dx * k * fb; b.y -= dy * k * fb;
            }
        }
    }
    function cut2DRope(r) {
        const m = 5 + (Math.random() * 6 | 0), a = r.pts.slice(0, m), b = r.pts.slice(m);
        const one = (pts, pa, pb) => ({ ...r, pts, pa, pb, snap: 1e9, age: 0 });
        const q = r.pts[m];
        addDrop(q.x, q.y, 2); addDrop(q.x + 6, q.y + 4, 2);
        return [one(a, true, false), one(b, false, true)];
    }
    function draw2DRope(r) {
        const Q = r.pts, n = Q.length - 1, l = r.rest * n;
        const thin = r.pa && r.pb ? Math.max(0.45, 1 - l / 650) : 0.8;
        const fade = r.ch === 2 && !(r.pa && r.pb) ? Math.max(0, 1 - r.age / 5) : 1;
        if (!fade) return;
        for (let i = 0; i < n; i++) {
            const a = Q[i], b = Q[i + 1], steps = Math.min(36, 1 + Math.hypot(b.x - a.x, b.y - a.y) / (r.w * thin * 0.35) | 0);
            for (let j = 0; j < steps; j++) {
                const k = (i + j / steps) / n;
                const root = Math.max(r.pa ? Math.pow(1 - k, 5) : 0, r.pb ? Math.pow(k, 5) : 0);
                const shape = r.ch === 2
                    ? 1 + root - 0.45 * Math.sin(k * Math.PI) + 0.22 * Math.pow(Math.max(0, Math.sin(k * 23 + r.w * 9)), 6)
                    : 0.9 + 0.15 * Math.sin(k * 17 + r.w) + 1.3 * root;
                stamp(mx, r.ch, a.x + (b.x - a.x) * j / steps, a.y + (b.y - a.y) * j / steps, r.w * shape * thin, r.al * fade * (r.ch === 1 ? 0.8 : 0.6));
            }
        }
        if (!r.pb) { const e = Q[n]; stamp(mx, r.ch, e.x, e.y, r.w * thin * 1.3, fade * 0.7); }
    }
    function markHit(x, y) {
        wobX = x; wobY = y; wobT = 0;
        marks.set([x, y, Math.min(1, 0.35 + hits * 0.1)], (mi = (mi + 1) % 4) * 3);
    }

    // ------------------------------------------------------------------
    // 3D Canlı Duvar (10.67m x 6.0m tam 16:9)
    // ------------------------------------------------------------------
    const wallCanvasTex = new THREE.CanvasTexture(faceCanvas);
    wallCanvasTex.minFilter = THREE.LinearFilter;
    wallCanvasTex.generateMipmaps = false;

    const RELIEF_F = [
        [672, 182, 125, 34, 0.20], [672, 272, 115, 98, -0.13],
        [500, 425, 100, 85, 0.13], [844, 425, 100, 85, 0.13],
        [672, 358, 28, 62, 0.17, 'nose'], [672, 413, 43, 34, 0.36, 'nose'],
        [672, 499, 84, 17, 0.17, 'lipU'], [672, 556, 80, 20, 0.21, 'lipL'],
        [672, 526, 92, 8, -0.08], [672, 637, 112, 48, 0.22, 'chin']
    ];
    const pressArr = Array.from({ length: 8 }, () => new THREE.Vector4(672, 270, 0, 34));
    const WUNIF = {
        map: { value: wallCanvasTex },
        out_: { value: 0 }, br: { value: 0 }, dent: { value: 0 },
        poke: { value: new THREE.Vector2(672, 400) },
        pull: { value: new THREE.Vector2(0, 0) },
        mouth: { value: 0 },
        nose: { value: new THREE.Vector2(0, 0) },
        lipU: { value: new THREE.Vector2(0, 0) },
        lipL: { value: new THREE.Vector2(0, 0) },
        chin: { value: new THREE.Vector2(0, 0) },
        press: { value: pressArr }
    };

    const wvs = `uniform float out_,br,dent,mouth;uniform vec2 poke,pull,nose,lipU,lipL,chin;uniform vec4 press[8];varying vec2 vU;varying vec3 vN,vP;
float g(vec2 p,vec2 o,vec2 r){vec2 d=(p-o)/r;return exp(-dot(d,d));}
float hf(vec2 p){vec2 d=(p-vec2(672.,400.))/vec2(520.,370.);float h=.42*pow(max(0.,1.-dot(d,d)),1.3)*(1.+.07*br);
${RELIEF_F.map(f => `h+=${f[4].toFixed(3)}*g(p${f[5] ? '-' + f[5] : ''},${V2(f[0], f[1])},${V2(f[2], f[3])});`).join('')}
vec2 e=(p-vec2(672.,270.))/vec2(72.,66.);h+=(.24-.7*out_)*sqrt(max(0.,1.-dot(e,e)))+out_*.13*exp(-pow((length(e)-1.15)/.2,2.));
h-=.38*mouth*g(p,vec2(672.,535.+mouth*24.),vec2(70.,14.+mouth*22.));
h-=.22*dent*g(p,poke,vec2(75.));
h+=min(length(pull)/48.,1.)*.3*g(p,vec2(672.,270.)+pull,vec2(105.,90.));
for(int i=0;i<8;i++){if(press[i].z>.001){vec2 pd=(p-press[i].xy)/press[i].w;h-=press[i].z*exp(-dot(pd,pd));}}
return h;}
void main(){vU=uv;vec2 p=vec2(uv.x*1344.,(1.-uv.y)*756.);vec3 q=position;q.z+=hf(p);
float x=hf(p+vec2(6.,0.))-hf(p-vec2(6.,0.)),y=hf(p+vec2(0.,6.))-hf(p-vec2(0.,6.));
vN=normalize(mat3(modelMatrix)*vec3(-x/.095,y/.095,1.));
vP=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;

    const wfs = `uniform sampler2D map;uniform float out_;uniform vec4 press[8];varying vec2 vU;varying vec3 vN,vP;
float l(vec2 o){return dot(texture2D(map,vU+o).rgb,vec3(.33));}
void main(){vec3 c=texture2D(map,vU).rgb;vec2 b=vec2(l(vec2(.002,0.))-l(vec2(-.002,0.)),l(vec2(0.,.003))-l(vec2(0.,-.003)));
vec3 n=normalize(normalize(vN)-vec3(b*.6,0.)),L=normalize(vec3(.4,.6,-.65)),v=normalize(cameraPosition-vP);
c*=clamp(1.+.75*(dot(n,L)-L.z),.45,1.3);c+=pow(max(0.,dot(reflect(-L,n),v)),28.)*.13;
vec2 fp=vec2(vU.x*1344.,(1.-vU.y)*756.);float er=length((fp-vec2(672.,270.))/vec2(72.,66.));
c*=1.-out_*.6*(1.-smoothstep(.2,1.05,er));c+=out_*pow(max(0.,dot(reflect(-L,n),v)),60.)*.5*(1.-smoothstep(1.,1.4,er));
float sk=out_*(1.-smoothstep(.7,1.08,er));vec2 ep=fp-vec2(672.,270.);float an=atan(ep.y,ep.x);
float fold=sin(an*11.+sin(er*9.+an*3.)*2.)*.5+.5;vec3 meat=mix(vec3(.09,.005,.015),vec3(.6,.11,.13),smoothstep(.15,1.,er))*(.65+.55*fold);
c=mix(c,meat,sk*.92);c+=sk*pow(fold,8.)*pow(max(0.,sin(er*23.+an*5.)),6.)*.5;
float ao=0.;for(int i=0;i<8;i++){if(press[i].z>.001){vec2 pd=(fp-press[i].xy)/(press[i].w*1.15);ao+=press[i].z*exp(-dot(pd,pd));}}
c*=1.-clamp(ao*2.4,0.,.42);
gl_FragColor=vec4(c,1.);}`;

    const wallMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(W, H, 160, 90),
        new THREE.ShaderMaterial({ uniforms: WUNIF, vertexShader: wvs, fragmentShader: wfs })
    );
    wallMesh.position.set(0, H / 2, 0);
    livingRoot.add(wallMesh);
    wallOccluders.push(wallMesh);

    const g2 = (px, py, ox, oy, rx, ry) => { const dx = (px - ox) / rx, dy = (py - oy) / ry; return Math.exp(-(dx * dx + dy * dy)); };
    const hf = (x, y) => {
        const d = ((x - 672) / 520) ** 2 + ((y - 400) / 370) ** 2;
        let h = 0.42 * Math.max(0, 1 - d) ** 1.3;
        for (const f of RELIEF_F) h += f[4] * g2(x, y, f[0], f[1], f[2], f[3]);
        return h + (out > 0 ? -0.46 : 0.24) * Math.sqrt(Math.max(0, 1 - ((x - 672) / 72) ** 2 - ((y - 270) / 66) ** 2));
    };
    const hfDyn = (x, y) => {
        const br = WUNIF.br.value, out_ = WUNIF.out_.value, mouth = WUNIF.mouth.value, dent_ = WUNIF.dent.value;
        const px = WUNIF.poke.value.x, py = WUNIF.poke.value.y, plx = WUNIF.pull.value.x, ply = WUNIF.pull.value.y;
        const mv = { nose: WUNIF.nose.value, lipU: WUNIF.lipU.value, lipL: WUNIF.lipL.value, chin: WUNIF.chin.value };
        const dx = (x - 672) / 520, dy = (y - 400) / 370;
        let h = 0.42 * Math.max(0, 1 - dx * dx - dy * dy) ** 1.3 * (1 + 0.07 * br);
        for (const f of RELIEF_F) { const o = f[5] ? mv[f[5]] : null; h += f[4] * g2(x - (o ? o.x : 0), y - (o ? o.y : 0), f[0], f[1], f[2], f[3]); }
        const ex = (x - 672) / 72, ey = (y - 270) / 66, er2 = ex * ex + ey * ey, er = Math.sqrt(er2);
        h += (0.24 - 0.7 * out_) * Math.sqrt(Math.max(0, 1 - er2)) + out_ * 0.13 * Math.exp(-(((er - 1.15) / 0.2) ** 2));
        h -= 0.38 * mouth * g2(x, y, 672, 535 + mouth * 24, 70, 14 + mouth * 22);
        h -= 0.22 * dent_ * g2(x, y, px, py, 75, 75);
        h += Math.min(Math.hypot(plx, ply) / 48, 1) * 0.3 * g2(x, y, 672 + plx, 270 + ply, 105, 90);
        return h;
    };
    const W3 = (px, py) => new THREE.Vector3((px / W0 - 0.5) * W, (1 - py / H0) * H, hf(px, py));

    // ------------------------------------------------------------------
    // 3D Göz ve Kopan Sinir/Kas/Damar Bağları (orijinal 1:1 boyut)
    // ------------------------------------------------------------------
    const nd = new Uint8Array(256 * 256 * 4);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 256;
    const NZ = new THREE.DataTexture(nd, 256, 256, THREE.RGBAFormat);
    NZ.wrapS = NZ.wrapT = THREE.RepeatWrapping;
    NZ.magFilter = NZ.minFilter = THREE.LinearFilter;
    NZ.needsUpdate = true;

    const eyeMat = new THREE.ShaderMaterial({
        uniforms: { map: { value: new THREE.TextureLoader().load(imgSrc) }, nm: { value: NZ } },
        vertexShader: `varying vec3 o,v,e,d;void main(){o=normalize(position);vec3 q=position*(1.+.075*smoothstep(.8,1.,o.z));
v=normalize(normalMatrix*normalize(o+(o-vec3(0.,0.,.8))*smoothstep(.82,.95,o.z)));
d=(cameraPosition-(modelMatrix*vec4(q,1.)).xyz)*mat3(modelMatrix);vec4 m=modelViewMatrix*vec4(q,1.);e=m.xyz;gl_Position=projectionMatrix*m;}`,
        fragmentShader: `uniform sampler2D map,nm;varying vec3 o,v,e,d;
float nz(vec3 p){return texture2D(nm,(p.xy+p.z*vec2(.73,1.37))/256.).r;}
void main(){vec3 n=normalize(o);vec2 q=n.xy*vec2(68.,62.);float front=step(0.,n.z),len=length(q);
q-=normalize(d).xy*8.*front*(1.-smoothstep(24.,36.,len));
vec3 c=texture2D(map,vec2((672.+q.x)/1344.,1.-(270.-q.y)/756.)).rgb;
vec3 w=n*3.+nz(n*4.)*1.4;float edge=smoothstep(.9,.2,n.z);
float vein=(1.-smoothstep(0.,.045,abs(nz(w*1.7)-.5)))+.6*(1.-smoothstep(0.,.035,abs(nz(w*4.3+5.)-.5)));
vec3 s=vec3(.87,.79,.74)*(.93+.14*nz(n*14.));s=mix(s,vec3(.84,.45,.43),edge*.45);
s=mix(s,vec3(.55,.06,.09),clamp(vein*edge,0.,1.)*.85);s=mix(s,vec3(.55,.2,.23),smoothstep(-.2,-.85,n.z));
float cap=1.-smoothstep(0.,.03,abs(nz(w*8.+nz(w*3.)*2.)-.5));s=mix(s,vec3(.62,.09,.1),cap*edge*.55);
c=mix(s,c,(1.-smoothstep(36.,56.,len))*front);c*=1.-.3*exp(-pow((len-33.)/3.,2.))*front;
vec3 m=normalize(v+(vec3(nz(n*22.),nz(n*22.+9.),.5)-.5)*.06),E=normalize(-e),L=normalize(vec3(-.4,.55,.73)),r=reflect(-E,m);
c*=.38+.75*clamp(dot(m,L)*.7+.3,0.,1.);c+=vec3(.2,.03,.02)*pow(1.-abs(dot(m,E)),2.);
c+=pow(max(0.,dot(r,L)),180.)*1.2+pow(max(0.,dot(r,normalize(vec3(.6,.2,.75)))),60.)*.35;
c+=pow(1.-max(0.,dot(m,E)),4.)*vec3(.4,.34,.36);vec2 wr=r.xy-vec2(-.38,.45);
float win=(1.-smoothstep(.09,.13,abs(wr.x)))*(1.-smoothstep(.12,.17,abs(wr.y)))*smoothstep(.008,.022,abs(wr.x))*step(0.,r.z);
c+=win*.75;gl_FragColor=vec4(c,1.);}`
    });

    const mkEyeBall = r => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 36), eyeMat);
    const eye3 = mkEyeBall(0.53);
    eye3.visible = false;
    livingRoot.add(eye3);

    const V = THREE.Vector3;
    const FB = 9, NS = 16, M = 7, SUB = 2, RN = (NS - 1) * SUB + 1, RV = 10;
    const strandMats = [0xd9b49c, 0x9c3038, 0x780b16].map((col, kind) => {
        const m = new THREE.MeshPhongMaterial({ color: col, specular: 0xbbaaaa, shininess: 130 });
        m.defines = { KIND: kind };
        m.onBeforeCompile = s => {
            s.uniforms.nm = { value: NZ };
            s.vertexShader = 'attribute vec3 q;varying vec3 vq;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvq=q;');
            s.fragmentShader = `varying vec3 vq;uniform sampler2D nm;float nz(vec3 p){return texture2D(nm,(p.xy+p.z*vec2(.73,1.37))/256.).r;}\n` +
                s.fragmentShader.replace('#include <color_fragment>', `float an=atan(vq.z,vq.y),u=vq.x;
float fib=nz(vec3(vq.yz*5.,u*5.)),fine=nz(vec3(vq.yz*13.,u*22.));
diffuseColor.rgb*=.66+.5*fib+.22*fine;
float ves=1.-smoothstep(.0,.05,abs(nz(vec3(vq.yz*2.2,u*13.))-.5));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.02,.05),ves*.75);
#if KIND==0
float sp=smoothstep(.93,1.,sin(an+u*19.+fib*2.)),sp2=smoothstep(.95,1.,sin(an*1.+u*15.+2.6));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.03,.05),sp);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.08,.25),sp2);
#endif
#if KIND==1
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.72,.66),smoothstep(.8,1.,u)+.25*smoothstep(.7,1.,sin(an*9.+fib*4.)));
#endif
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,0.,.02),smoothstep(.62,.85,nz(vec3(vq.yz*1.5,u*7.+4.))));`)
                .replace('#include <dithering_fragment>', `float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
gl_FragColor.rgb+=vec3(.5,.22,.2)*rim*.6+vec3(pow(nz(vec3(vq.yz*9.,u*30.)),9.))*.5;`);
        };
        return m;
    });

    const mkIdx = (a, b) => {
        const r = [];
        for (let i = a; i < b; i++) for (let j = 0; j < RV; j++) {
            const p = i * RV + j, q = i * RV + (j + 1) % RV;
            r.push(p, q, p + RV, q, q + RV, p + RV);
        }
        return r;
    };
    const ixFull = mkIdx(0, RN - 1), ixSock = mkIdx(0, M * SUB), ixCut = ixSock.concat(mkIdx((M + 1) * SUB, RN - 1));

    const strands = [
        [0, 0.115, 999, 0, 0, 0, 0, -0.5, 0.105],
        [1, 0.065, 200, 0, 0.36, 0, 0.4, -0.3, 0.085],
        [1, 0.065, 250, 0, -0.36, 0, -0.4, -0.3, 0.088],
        [1, 0.055, 290, -0.4, 0, -0.43, 0, -0.27, 0.08],
        [1, 0.055, 320, 0.4, 0, 0.43, 0, -0.27, 0.08],
        [2, 0.02, 95, -0.25, 0.25, -0.3, 0.2, -0.37, 0.055],
        [2, 0.015, 150, 0.3, 0.2, 0.25, 0.3, -0.36, 0.055],
        [2, 0.018, 230, -0.2, -0.3, -0.2, -0.35, -0.33, 0.055],
        [2, 0.013, 310, 0.25, -0.25, 0.3, -0.2, -0.37, 0.055]
    ].map(a => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RN * RV * 3), 3));
        const qa = new Float32Array(RN * RV * 3);
        for (let i = 0; i < RN; i++) for (let k = 0; k < RV; k++) {
            const ang = k / RV * Math.PI * 2;
            qa.set([i / (RN - 1), Math.cos(ang), Math.sin(ang)], (i * RV + k) * 3);
        }
        g.setAttribute('q', new THREE.BufferAttribute(qa, 3));
        g.setIndex(ixFull);
        const mesh = new THREE.Mesh(g, strandMats[a[0]]);
        mesh.frustumCulled = false;
        mesh.visible = false;
        livingRoot.add(mesh);

        const fg = new THREE.BufferGeometry();
        fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FB * 12), 3));
        const fib = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: [0xa98577, 0x6d252c, 0x4d0a10][a[0]] }));
        fib.frustumCulled = false;
        fib.visible = false;
        livingRoot.add(fib);

        return {
            fib, tear: 0, neck: 0, broke: 0, mesh, type: a[0],
            r: a[1], snap: a[2],
            s: new V(a[3], a[4], 0),
            e: new V(a[5], a[6], a[7]),
            cutRest: a[8], modeIdx: 0, cut: false, rest: 0.04,
            p: Array.from({ length: NS }, () => new V()),
            o: Array.from({ length: NS }, () => new V())
        };
    });

    const fa = new V(), fb = new V(), fo = new V(), fm = new V(), fd = new V();
    const Tvec = new V(), N1 = new V(), N2 = new V(), Zvec = new V(0, 0, 1), Xvec = new V(1, 0, 0), tmpV = new V();

    const nodeRad = (st, i, sc) => {
        const k = i / (NS - 1);
        let r = st.r * (1 + 0.08 * Math.sin(i * 2.3));
        if (st.cut) {
            if (i <= M) { const u = i / M; r *= u === 1 ? 0.26 : 1 - 0.22 * u + 0.2 * (i === M - 1 ? 1 : 0); }
            else { const u = (NS - 1 - i) / (NS - 1 - M); r *= sc * (u === 1 ? 0.26 : 1 - 0.22 * u + 0.2 * (i === M + 1 ? 1 : 0)); }
        } else {
            r *= 1 - 0.78 * st.neck * Math.exp(-(((i - M - 0.5) / 1.7) ** 2));
            r *= (1 + 0.55 * Math.pow(Math.abs(k - 0.5) * 2, 5)) * (1 + (sc - 1) * k);
        }
        return r;
    };

    function collideWall(st, Q, O, lastEnd, sc, dt, applyPush, pressOut, pokeX, pokeY, pokeAmt) {
        for (let i = 1; i <= lastEnd; i++) {
            if ((st.cut && i > M && i === NS - 1) || (!st.cut && i === NS - 1)) continue;
            const p = Q[i];
            if (p.y < 0.025) { p.y = 0.025; if (O[i].y < 0.025) O[i].y = 0.025; }
            const ix = p.x / W * W0 + 672, iy = (1 - p.y / H) * H0;
            if (ix < 0 || ix > W0 || iy < 0 || iy > H0) continue;
            const er = Math.hypot((ix - 672) / 68, (iy - 270) / 62);
            if (applyPush && st.cut && i <= M && er < 1.35 && p.z < 0.44) p.z += 0.35 * dt;
            const surfZ = hfDyn(ix, iy), nr = nodeRad(st, i, sc), minZ = surfZ + nr * 0.85;
            if (applyPush && pokeAmt > 0.08 && st.cut && i <= M) {
                const pdx = ix - pokeX, pdy = iy - pokeY, pd = Math.hypot(pdx, pdy);
                if (pd < 85) {
                    const f = (1 - pd / 85) * pokeAmt * 0.04;
                    p.z += f;
                    if (pd > 1) { p.x += pdx / pd * f * 0.45; p.y -= pdy / pd * f * 0.45; }
                }
            }
            if (er > 0.68 || i >= 2) {
                const pen = minZ - p.z;
                if (pen > 0) {
                    const targetZ = minZ - Math.min(0.08, pen * 0.55);
                    if (p.z < targetZ) {
                        p.z = targetZ;
                        if (O[i].z < targetZ) O[i].z = targetZ;
                        O[i].x += (p.x - O[i].x) * 0.28;
                        O[i].y += (p.y - O[i].y) * 0.28;
                    }
                    if (pressOut && st.type !== 2 && er > 0.76) {
                        const weight = Math.min(1, st.r / 0.095);
                        const d = Math.min(0.105, (0.025 + pen * 0.75) * weight);
                        if (d > pressOut.z) { pressOut.x = ix; pressOut.y = iy; pressOut.z = d; pressOut.w = 26 + nr * 170; }
                    }
                } else if (pressOut && st.type !== 2 && er > 0.78 && p.z < minZ + 0.065) {
                    const weight = Math.min(1, st.r / 0.095);
                    const d = (1 - (p.z - minZ) / 0.065) * 0.055 * weight;
                    if (d > pressOut.z) { pressOut.x = ix; pressOut.y = iy; pressOut.z = d; pressOut.w = 26 + nr * 170; }
                }
            }
        }
    }

    function simStrand(st, A, B, sc, dt, hideEye, pokeX, pokeY, pokeAmt, assignPress) {
        const Q = st.p, O = st.o, len = A.distanceTo(B);
        const targetRest = st.cut ? st.cutRest : Math.max(0.03, len / (NS - 1) * 0.93);
        st.rest = st.cut ? st.rest + (targetRest - st.rest) * (1 - Math.exp(-dt * 13)) : targetRest;
        const lastEnd = (st.cut && hideEye) ? M : NS - 1;
        for (let i = 1; i <= lastEnd; i++) {
            if ((!st.cut && i === NS - 1) || (st.cut && !hideEye && i === NS - 1)) continue;
            tmpV.copy(Q[i]);
            Q[i].addScaledVector(Tvec.subVectors(Q[i], O[i]), 0.92);
            Q[i].y -= 6.8 * dt * dt;
            O[i].copy(tmpV);
        }
        Q[0].copy(A);
        if (!(st.cut && hideEye)) Q[NS - 1].copy(B);
        const stretch = Math.min(1, len / 2.8);
        for (let it = 0; it < 10; it++) {
            for (let i = 0; i < NS - 1; i++) {
                if (st.cut && i === M) continue;
                if (st.cut && hideEye && i > M) break;
                const a = Q[i], b = Q[i + 1], rest = st.rest * (st.cut && i > M ? sc : 1), l = a.distanceTo(b) || 1e-4;
                const fa_ = i > 0 ? 1 : 0, fb_ = i < NS - 2 ? 1 : 0;
                Tvec.subVectors(b, a).multiplyScalar((l - rest) / l / (fa_ + fb_ || 1));
                if (fa_) a.add(Tvec);
                if (fb_) b.sub(Tvec);
            }
            if (it === 5 || it === 8) collideWall(st, Q, O, lastEnd, sc, dt, false, null, pokeX, pokeY, pokeAmt);
        }
        const po = assignPress ? { x: 672, y: 270, z: 0, w: 34 } : null;
        collideWall(st, Q, O, lastEnd, sc, dt, true, po, pokeX, pokeY, pokeAmt);
        if (assignPress && po) assignPress(po);

        const arr = st.mesh.geometry.attributes.position.array;
        for (let n = 0; n <= lastEnd * SUB; n++) {
            let i = Math.min(Math.floor(n / SUB), lastEnd - 1), f = n / SUB - i;
            if (st.cut && i === M) { if (f > 0 && n < (M + 1) * SUB) continue; i = M - 1; f = 1; }
            const lo = st.cut && i > M ? M + 1 : 0, hi = st.cut && i < M ? M : lastEnd;
            const a = Q[Math.max(lo, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(hi, i + 2)], f2 = f * f, f3 = f2 * f;
            for (const ax of ['x', 'y', 'z']) {
                const m1 = (c[ax] - a[ax]) / 2, m2 = (d[ax] - b[ax]) / 2;
                fm[ax] = (2 * f3 - 3 * f2 + 1) * b[ax] + (f3 - 2 * f2 + f) * m1 + (3 * f2 - 2 * f3) * c[ax] + (f3 - f2) * m2;
                Tvec[ax] = (6 * f2 - 6 * f) * b[ax] + (3 * f2 - 4 * f + 1) * m1 + (6 * f - 6 * f2) * c[ax] + (3 * f2 - 2 * f) * m2;
            }
            let r = nodeRad(st, i, sc) * (1 - f) + nodeRad(st, i + 1, sc) * f;
            if (!st.cut) r *= 1 - 0.45 * stretch * Math.sin(n / (RN - 1) * Math.PI);
            if (Tvec.lengthSq() < 1e-9) Tvec.set(0, -1, 0); else Tvec.normalize();
            N1.crossVectors(Tvec, Math.abs(Tvec.z) < 0.9 ? Zvec : Xvec).normalize();
            N2.crossVectors(Tvec, N1);
            for (let k = 0; k < RV; k++) {
                const an = k / RV * Math.PI * 2;
                const w = r * (1 + 0.13 * Math.sin(an * (st.type === 1 ? 6 : 4) + n * 0.22) + 0.06 * Math.sin(n * 1.3 + an * 2));
                const c1 = Math.cos(an) * w, s1 = Math.sin(an) * w, o = (n * RV + k) * 3;
                arr[o] = fm.x + N1.x * c1 + N2.x * s1;
                arr[o + 1] = fm.y + N1.y * c1 + N2.y * s1;
                arr[o + 2] = fm.z + N1.z * c1 + N2.z * s1;
            }
        }
        st.mesh.geometry.attributes.position.needsUpdate = true;
        st.mesh.geometry.computeVertexNormals();
    }

    function simFibres(st, sc, hideEye) {
        const show = st.mesh.visible && (st.cut || st.neck > 0.3);
        st.fib.visible = show;
        if (!show) return;
        const Q = st.p, arr = st.fib.geometry.attributes.position.array;
        let n = 0;
        const put = v => { arr[n++] = v.x; arr[n++] = v.y; arr[n++] = v.z; };
        for (let j = 0; j < FB; j++) {
            const an = j * 2.4, len = st.r * (0.5 + ((j * 37) % 11) / 9), broken = st.cut || st.tear * FB > j + 0.5;
            fo.set(Math.cos(an), Math.sin(an * 1.7) * 0.5, Math.sin(an)).multiplyScalar(st.r * 0.62);
            if (!broken) {
                fa.copy(Q[M - 1]).add(fo); fb.copy(Q[M + 2]).add(fo);
                fm.addVectors(Q[M], Q[M + 1]).multiplyScalar(0.5).addScaledVector(fo, 0.45);
                put(fa); put(fm); put(fm); put(fb); continue;
            }
            for (const [e, q, s] of [[M, M - 1, 1], [M + 1, M + 2, sc]]) {
                fa.copy(Q[e]).addScaledVector(fo, st.cut ? 0.3 * s : 0.7);
                fd.subVectors(Q[e], Q[q]).normalize().addScaledVector(fo, 2.5); fd.y -= 0.7;
                fb.copy(fa).addScaledVector(fd.normalize(), len * s);
                if (st.cut && hideEye && e > M) { fa.copy(Q[M]); fb.copy(fa); }
                put(fa); put(fb);
            }
        }
        st.fib.geometry.attributes.position.needsUpdate = true;
    }

    // Kan damlaları
    const bloodMat = new THREE.MeshPhongMaterial({ color: 0x7a0a10, specular: 0x886666, shininess: 90 });
    const bloodGeo = new THREE.SphereGeometry(0.025, 8, 6);
    const blood = Array.from({ length: 60 }, () => {
        const m = new THREE.Mesh(bloodGeo, bloodMat);
        m.visible = false;
        livingRoot.add(m);
        return m;
    });
    let bi = 0;
    function bleed(p, n) {
        while (n--) {
            const m = blood[bi = (bi + 1) % 60];
            m.position.copy(p);
            m.visible = true;
            m.scale.setScalar(0.5 + Math.random());
            m.userData.vel = new V((Math.random() - 0.5) * 1.8, Math.random() * 1.3, Math.random() * 1.5);
        }
    }

    // Gözü tutan el (camera'ya bağlı)
    const skinMat = new THREE.MeshPhongMaterial({ color: 0xd59a7e, shininess: 12 });
    const hand = new THREE.Group();
    hand.position.set(0.26, -0.27, -0.75);
    hand.visible = false;
    camera.add(hand);

    const addBone = (a, b, r) => {
        const A = new V(...a), B = new V(...b), d = B.clone().sub(A);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, d.length(), 10), skinMat);
        m.position.copy(A).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
        hand.add(m);
        for (const pt of [A, B]) {
            const s = new THREE.Mesh(new THREE.SphereGeometry(r * (pt === A ? 1 : 0.85), 10, 8), skinMat);
            s.position.copy(pt);
            hand.add(s);
        }
    };
    for (let i = 0; i < 4; i++) {
        const x = -0.09 + i * 0.06;
        addBone([x * 0.7, -0.13, 0.02], [x, -0.12, -0.11], 0.032);
        addBone([x, -0.12, -0.11], [x * 1.1, -0.02, -0.14], 0.027);
    }
    addBone([-0.08, -0.15, 0.05], [-0.16, -0.09, -0.01], 0.038);
    addBone([-0.16, -0.09, -0.01], [-0.14, -0.01, -0.04], 0.029);
    addBone([0, -0.15, 0.02], [0.03, -0.17, 0.08], 0.075);
    addBone([0.03, -0.17, 0.08], [0.22, -0.34, 0.35], 0.07);
    const eyeH = mkEyeBall(0.12);
    hand.add(eyeH);

    // ------------------------------------------------------------------
    // Islanan ve yansıtan ahşap zemin (10.67m x 11.0m)
    // ------------------------------------------------------------------
    const mkC = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return [k, k.getContext('2d')]; };
    const [wc, wx] = mkC(512, 512);
    for (let i = 0; i < 8; i++) {
        let y = -Math.random() * 300;
        while (y < 512) {
            const len = 180 + Math.random() * 260, t = Math.random() * 18;
            wx.fillStyle = `rgb(${112 + t},${72 + t * 0.7},${44 + t * 0.4})`;
            wx.fillRect(i * 64, y, 64, len);
            for (let j = 0; j < 16; j++) {
                wx.strokeStyle = `rgba(45,22,8,${0.08 + Math.random() * 0.22})`;
                const px = i * 64 + Math.random() * 64;
                wx.beginPath();
                wx.moveTo(px, y);
                wx.bezierCurveTo(px + 7, y + len * 0.3, px - 7, y + len * 0.7, px + 2, y + len);
                wx.stroke();
            }
            wx.fillStyle = 'rgba(20,8,0,.7)';
            wx.fillRect(i * 64, y, 64, 2);
            wx.fillRect(i * 64, y, 2, len);
            y += len;
        }
    }
    const woodTex = new THREE.CanvasTexture(wc);
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;

    const [dc, dx_] = mkC(512, 528);
    const dampTex = new THREE.CanvasTexture(dc);
    dampTex.flipY = false;
    dampTex.generateMipmaps = false;
    dampTex.minFilter = THREE.LinearFilter;
    dx_.fillStyle = '#000';
    dx_.fillRect(0, 0, 512, 528);

    function soak(lx, lz, r) {
        const a = (lx / W + 0.5) * 512, b = (lz / D) * 528, q = r * 48;
        const gr = dx_.createRadialGradient(a, b, 0, a, b, q);
        gr.addColorStop(0, 'rgba(255,255,255,.4)');
        gr.addColorStop(0.6, 'rgba(255,255,255,.25)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        dx_.fillStyle = gr;
        dx_.fillRect(a - q, b - q, q * 2, q * 2);
        dampTex.needsUpdate = true;
    }

    const ripArr = Array.from({ length: 10 }, () => new THREE.Vector3(0, 0, -9));
    const floorMat = new THREE.ShaderMaterial({
        uniforms: { wood: { value: woodTex }, damp: { value: dampTex }, wall: { value: wallCanvasTex }, rip: { value: ripArr }, time: { value: 0 }, lampInt: { value: baseLampIntensity } },
        vertexShader: 'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
        fragmentShader: `uniform sampler2D wood,damp,wall;varying vec3 wp;uniform vec3 rip[10];uniform float time,lampInt;
float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
vec2 w2l(vec3 q){return vec2(${n3(cx)}-q.x,${n3(zMax)}-q.z);}
float mDamp(vec2 o){vec2 l=w2l(wp)+o;l+=(vec2(nz(l*7.),nz(l*7.+9.))-.5)*.16;return texture2D(damp,vec2(l.x/${n3(W)}+.5,l.y/${n3(D)})).r;}
void main(){
 vec2 lp2=w2l(wp);
 vec3 c=texture2D(wood,wp.xz/3.).rgb;
 vec3 lightPos=vec3(${n3(cx)},5.5,${n3(zMax - 4.0)})-wp;
 c*=(.58+2.4/(3.+.12*dot(lightPos,lightPos))*.6)*clamp(lampInt/${n3(baseLampIntensity)},.12,1.5);
 float d=mDamp(vec2(0.)),w=smoothstep(.27,.36,d);c*=1.-.45*smoothstep(.03,.3,d);
 vec3 n=normalize(vec3((mDamp(vec2(.04,0.))-mDamp(vec2(-.04,0.)))*.5,1.,(mDamp(vec2(0.,.04))-mDamp(vec2(0.,-.04)))*.5));
 vec2 rg=vec2(0.);for(int i=0;i<10;i++){float age=time-rip[i].z;if(age>0.&&age<1.6){vec2 dv=lp2-rip[i].xy;float l=length(dv)+1e-4,x=l-age*.55;rg+=dv/l*sin(x*75.)*exp(-x*x*260.)*(1.-age/1.6);}}
 n=normalize(n+vec3(-rg.x,0.,-rg.y)*.45*max(w,.35));c*=1.-.25*(w-smoothstep(.36,.6,d));
 vec3 v=normalize(wp-cameraPosition),r=reflect(v,n),f=vec3(.35,.26,.27)*clamp(lampInt/${n3(baseLampIntensity)},.15,1.2);
 if(r.z>0.001){vec3 q=wp+r*((${n3(zMax)}-wp.z)/r.z);if(abs(q.x-${n3(cx)})<${n3(W / 2)}&&q.y>0.&&q.y<${n3(H)})f=texture2D(wall,vec2((${n3(xMax)}-q.x)/${n3(W)},q.y/${n3(H)})).rgb;}
 c=mix(c,f,w*(.14+.7*pow(1.-max(0.,dot(-v,n)),3.)));
 c+=w*(pow(max(0.,dot(r,normalize(lightPos))),350.)*2.+pow(max(0.,dot(r,normalize(lightPos))),40.)*.18)*clamp(lampInt/${n3(baseLampIntensity)},.0,1.4);
 c+=max(w,.3)*max(0.,rg.x+rg.y)*.22;
 gl_FragColor=vec4(c,1.);}`
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(cx, 0.002, cz);
    livingGroup.add(floorMesh);
    wallOccluders.push(floorMesh);

    // Su damlaları (InstancedMesh)
    const PN = 300, ps = [];
    const pts = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 n,e;void main(){mat4 w=modelViewMatrix*instanceMatrix;vec4 q=w*vec4(position,1.);n=normalize(mat3(w)*(position/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));e=-q.xyz;gl_Position=projectionMatrix*q;}',
        fragmentShader: 'varying vec3 n,e;void main(){vec3 N=normalize(n),V=normalize(e);float f=pow(1.-abs(dot(N,V)),2.),s=pow(max(0.,dot(N,normalize(vec3(-.4,.6,.7)))),60.),c=pow(max(0.,dot(N,normalize(vec3(.3,-.7,.5)))),8.);gl_FragColor=vec4(mix(vec3(.55,.62,.7),vec3(1.),f+s)+c*.3,clamp(.12+.6*f+s+c*.4,0.,1.));}'
    }), PN);
    pts.frustumCulled = false;
    livingRoot.add(pts);
    const dmObj = new THREE.Object3D(), upV = new V(0, 1, 0), velV = new V();
    dmObj.scale.setScalar(0); dmObj.updateMatrix();
    for (let i = 0; i < PN; i++) pts.setMatrixAt(i, dmObj.matrix);

    let pIdx = 0, dripT = 0, ripIdx = 0;
    const spawnDrop = (x, y, z, vx, vy, vz, wet, s) => { ps[pIdx] = { x, y, z, vx, vy, vz, wet, s: s || 0.022 }; pIdx = (pIdx + 1) % PN; };
    const addRipple = (lx, lz) => { ripArr[ripIdx = (ripIdx + 1) % 10].set(lx, lz, simTime); };
    const onSplash = (px, r) => {
        const lx = (px / W0 - 0.5) * W, lz = 0.15 + Math.random() * Math.random() * 0.9;
        soak(lx, lz, 0.14 + r * 0.025);
        soak(lx + (Math.random() - 0.5) * 0.5, lz + Math.random() * 0.4, 0.2);
        addRipple(lx, lz);
        for (let i = 0; i < 12; i++) {
            const a = Math.random() * Math.PI * 2, v = 0.25 + Math.random() * 0.6;
            spawnDrop(lx, 0.02, lz, Math.cos(a) * v, 0.5 + Math.random() * 1.3, Math.sin(a) * v, false, 0.006 + Math.random() * 0.012);
        }
    };

    // ------------------------------------------------------------------
    // Işın -> yüz görsel koordinatları (0..1344, 0..756)
    // ------------------------------------------------------------------
    const _invRoot = new THREE.Matrix4();
    const _localRay = new THREE.Ray();
    const _localCamPos = new THREE.Vector3();
    const _tmpWorld = new THREE.Vector3();
    const _tmpQuat = new THREE.Quaternion();
    const _invRootQuat = new THREE.Quaternion();
    const _fly0 = new V();
    const _rayCenter = new THREE.Vector2(0, 0);
    let _flyT = 1, _wasShown = false, _wasFree = false, _isHovering = false, _pointerDown = false;
    const nextPress = Array.from({ length: 8 }, () => ({ x: 672, y: 270, z: 0, w: 34 }));

    function hitFace(maxDist = 12.0) {
        livingRoot.updateMatrixWorld(true);
        raycaster.setFromCamera(_rayCenter, camera);

        if (!_pointerDown && eye3.visible) {
            const eHits = raycaster.intersectObject(eye3);
            if (eHits.length > 0 && eHits[0].distance < maxDist) return [eye[0], eye[1]];
        }

        _invRoot.copy(livingRoot.matrixWorld).invert();
        _localRay.copy(raycaster.ray).applyMatrix4(_invRoot);
        const o = _localRay.origin, v = _localRay.direction;
        if (v.z > -0.01) return null;

        let z = (_pointerDown && mode === 'eye' && eye3.visible) ? eye3.position.z : 0.3;
        let px = 0, py = 0, dist = 0;
        for (let i = 0; i < 7; i++) {
            const k = (z - o.z) / v.z;
            if (k < 0) return null;
            dist = k;
            px = (o.x + v.x * k) / W * W0 + 672;
            py = (1 - (o.y + v.y * k) / H) * H0;
            if (_pointerDown && mode === 'eye') break;
            z = (z + hf(px, py)) * 0.5;
        }
        if (dist > maxDist || px < 0 || px > W0 || py < 0 || py > H0) return null;
        return [px, py];
    }

    function simDown(px, py) {
        if (eyeTaken) {
            mode = 'skin'; downPt = [px, py]; poke = [px, py]; dgoal = [0, 0];
            return;
        }
        if (inHand) {
            if (Math.hypot(px - 672, py - 270) < 130) {
                inHand = false; free = false; eye[0] = 672; eye[1] = 305; ropes = [];
            }
            return;
        }
        if (Math.hypot(px - eye[0], py - eye[1]) < 85) {
            mode = 'eye'; grab = [eye[0] - px, eye[1] - py]; want = eye.slice();
        } else {
            const pt = partAt([px, py]);
            if (pt) {
                mode = 'part'; downPt = [px, py]; held = pt; hover = [px, py];
                held.v[1] += held === P[3] ? 40 : 110;
            } else {
                mode = 'skin'; downPt = [px, py]; poke = [px, py]; dgoal = [0, 0];
            }
        }
    }

    function simMove(px, py) {
        const dx0 = px - 672, dy0 = py - 270, l0 = Math.hypot(dx0, dy0) || 1, m0 = Math.min(1, l0 / 300) * 14;
        goal = [dx0 / l0 * m0, dy0 / l0 * m0 * 0.8];
        idle = simTime + 2.5;
        hover = [px, py];
        if (mode === 'part' && held) {
            const dx = px - downPt[0], dy = py - downPt[1], l = Math.hypot(dx, dy);
            const k = l ? held.max * (1 - Math.exp(-l / held.max / 2)) / l : 0;
            held.t = [dx * k, dy * k];
        } else if (mode === 'eye') {
            want = [Math.max(40, Math.min(1304, px + grab[0])), Math.max(40, Math.min(716, py + grab[1]))];
        } else if (mode === 'skin') {
            const dx = px - downPt[0], dy = py - downPt[1], l = Math.hypot(dx, dy);
            const k = l ? Math.min(l, 75) / l : 0;
            dgoal = [dx * k, dy * k];
        }
    }

    function simUp() {
        mode = null;
        if (held) held.t = [0, 0];
        held = null;
        dgoal = [0, 0];
    }

    // ------------------------------------------------------------------
    // Ana kare güncellemesi (oda gizliyken uyur)
    // ------------------------------------------------------------------
    function updateLiving(delta) {
        if (!imgReady) return;
        const roomVisible = !!(roomGroups.EXTRA_ROOM_2 && roomGroups.EXTRA_ROOM_2.visible);
        hand.visible = inHand;
        if (!roomVisible) {
            if (inHand && _flyT < 1) {
                _flyT = 1;
                eyeH.position.set(0, 0, 0);
                eyeH.scale.setScalar(1);
                eyeH.rotation.set(0, 0, 0);
            }
            return;
        }

        const dt = Math.min(0.033, delta);
        simTime += dt;
        const t = simTime;

        livingRoot.updateMatrixWorld(true);
        _invRoot.copy(livingRoot.matrixWorld).invert();
        _localCamPos.copy(camera.position).applyMatrix4(_invRoot);

        if (controls.isLocked && gameState === 'EXTRA_ROOM_2') {
            const hp = hitFace(12.0);
            if (hp) { simMove(hp[0], hp[1]); _isHovering = true; }
            else if (_isHovering && !_pointerDown) { hover = null; _isHovering = false; }
        }

        if (!mode) {
            goal = [Math.max(-1, Math.min(1, _localCamPos.x / 3.5)) * 14, Math.max(-1, Math.min(1, (3.6 - _localCamPos.y) / 2.5)) * 9];
            nextLook = t + 1;
        }
        if (t > idle && t > nextLook) {
            goal = Math.random() < 0.35 ? [0, 0] : [(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 14];
            nextLook = t + 0.7 + Math.random() * 2.2;
        }
        const lk = 1 - Math.exp(-dt * 14);
        look[0] += (goal[0] - look[0]) * lk;
        look[1] += (goal[1] - look[1]) * lk;

        if (t > nextBlink) { bs = t; nextBlink = t + 3 + Math.random() * 4; }
        const bb = (t - bs) / 0.45;
        const blink = bb > 0 && bb < 1 && out === 0 ? Math.min(1, Math.sin(bb * Math.PI) * 1.4) : 0;

        if (inHand || eyeTaken) { eye[0] = 672; eye[1] = -500; free = true; ropes = []; }

        let dx = eye[0] - E[0], dy = eye[1] - E[1], dist = Math.hypot(dx, dy);
        if (mode === 'eye') {
            const wx_ = want[0] - eye[0], wy_ = want[1] - eye[1], l = Math.hypot(wx_, wy_);
            const max = (free ? 500 : 18 + Math.min(1, dist / 220) * 105) * dt;
            const k = l ? Math.min(l, max) / l : 0;
            eye[0] += wx_ * k; eye[1] += wy_ * k;
            if (free && Math.hypot(want[0] - E[0], want[1] - E[1]) < 55) free = false;
        } else if (!free && dist > 0) {
            const k = dist < 150 ? Math.min(dist, 30 * dt + dist * dt * 0.7) / dist : 0;
            eye[0] -= dx * k; eye[1] -= dy * k;
            if (dist >= 150) eye[1] += Math.max(0, 320 - dist) * dt * 0.15;
        }
        dx = eye[0] - E[0]; dy = eye[1] - E[1]; dist = Math.hypot(dx, dy);
        if (dist > 345) free = true;
        out = Math.min(1, dist / 6);
        if (dist > 6 && !ropes.length && !free) build2DRopes();
        if (dist < 3 && !free) ropes = [];
        ropes = ropes.flatMap(r => { r.age += dt; if (r.pa && r.pb && (free || dist > r.snap)) return cut2DRope(r); return [r]; });
        if (free) ropes = ropes.filter(r => r.ch !== 2);
        const sk = free ? 0 : Math.min(dist * 0.3, 48) / (dist || 1);
        sock = [E[0] + dx * sk, E[1] + dy * sk];
        ropes.forEach(r => sim2DRope(r, dt));
        pain += ((free ? 0.6 + 0.1 * Math.sin(t * 2.3) : Math.min(1, dist / 170)) - pain) * (1 - Math.exp(-dt * 2));

        if (dist > 12 && t > nextDrop) {
            addDrop(E[0] + (Math.random() - 0.5) * 90, E[1] + 42 + Math.random() * 10, 0);
            const rr = ropes[Math.random() * ropes.length | 0];
            if (rr) { const pp = rr.pts[rr.pts.length >> 1]; addDrop(pp.x, pp.y, 2); }
            if (!inHand && !eyeTaken) addDrop(eye[0] + (Math.random() - 0.5) * 40, eye[1] + 66, 2);
            nextDrop = t + (mode === 'eye' ? 0.35 : 1.3) + Math.random() * 0.5;
        }
        if (pain > 0.15 && t > nextTear) { addDrop(E[0] + (Math.random() < 0.5 ? -1 : 1) * 64, E[1] + 14, 1); nextTear = t + 0.8 + Math.random(); }

        if (mode && mode !== wasMode) {
            if (mode !== 'eye') { hits = Math.min(9, hits + 1); if (hits < 2.2 && emo[0] < 0.3) shock = 0.9; if (hover) markHit(hover[0], hover[1]); }
            else shock = 1.1;
        }
        wasMode = mode;
        if (mode === 'skin' && hover) {
            const v = petAt ? Math.hypot(hover[0] - petAt[0], hover[1] - petAt[1]) : 0;
            petAt = hover.slice();
            if (v > 0.4 && v < 22) { pet = Math.min(1.6, pet + dt * 1.3); hits = Math.max(0, hits - dt * 1.6); }
        } else petAt = null;
        if (dist > 25) hurt = Math.min(1, hurt + dt * (free ? 2 : 0.7)); else hurt = Math.max(0, hurt - dt * 0.09);
        hits = Math.max(0, hits - dt * 0.3); pet = Math.max(0, pet - dt * 0.18); shock = Math.max(0, shock - dt);
        const sad = Math.max(hurt, hits > 6 ? 1 : 0), ang = hits > 2.5 ? Math.min(1, (hits - 2.5) / 1.5) * (1 - sad) : 0;
        const tg = [Math.min(1, pet * 1.4) * (1 - sad) * (1 - ang), ang, sad, shock > 0 ? 1 - sad * 0.5 : 0];
        tg.forEach((v, i) => { emo[i] += (v - emo[i]) * (1 - Math.exp(-dt * (i === 3 ? 11 : v > emo[i] ? 3.5 : 1.6))); });

        wobT += dt;
        for (let i = 0; i < 4; i++) marks[i * 3 + 2] = Math.max(0, marks[i * 3 + 2] - dt * 0.07);

        const near = hover && mode !== 'eye' && Math.hypot((hover[0] - 672) / 115, (hover[1] - 535 - open * 25) / (52 + open * 30)) < 1;
        const goalOpen = Math.min(1, Math.max(near ? 1 : 0, pain * 0.85, emo[3] * 0.8, emo[0] * 0.16, P[2].o[1] / 18, P[3].o[1] / 22));
        openV += ((goalOpen - open) * 90 - openV * 15) * dt;
        open = Math.max(0, Math.min(1.08, open + openV * dt));
        P.forEach(a => { for (let i = 0; i < 2; i++) { a.v[i] += ((a.t[i] - a.o[i]) * a.k - a.v[i] * a.d) * dt; a.o[i] = Math.max(-22, Math.min(22, a.o[i] + a.v[i] * dt)); } });
        nsq += ((held === P[0] ? 1 : 0) - nsq) * (1 - Math.exp(-dt * 12));
        dent += ((mode === 'skin' ? 1 : 0) - dent) * (1 - Math.exp(-dt * (mode === 'skin' ? 7 : 1.3)));
        const kd = 1 - Math.exp(-dt * (mode === 'skin' ? 5 : 1.6));
        drag[0] += (dgoal[0] - drag[0]) * kd; drag[1] += (dgoal[1] - drag[1]) * kd;
        const br = Math.sin(t * 1.15) + (pain > 0.3 ? 0.25 * pain * Math.sin(t * 5) : 0);
        const pk = free ? 0 : Math.min(dist * 0.3, 48) / (dist || 1);

        gl.useProgram(pr);
        gl.uniform2f(ULOC.res, W0, H0);
        gl.uniform2f(ULOC.look, look[0], look[1]);
        gl.uniform2f(ULOC.poke, poke[0], poke[1]);
        gl.uniform2f(ULOC.drag, drag[0], drag[1]);
        gl.uniform2f(ULOC.pull, (eye[0] - 672) * pk, (eye[1] - 270) * pk);
        gl.uniform1f(ULOC.dent, dent);
        gl.uniform1f(ULOC.br, br);
        gl.uniform1f(ULOC.blink, blink);
        gl.uniform1f(ULOC.pain, pain);
        gl.uniform1f(ULOC.out_, out);
        gl.uniform1f(ULOC.mouth, open + 0.025 * Math.max(0, br));
        gl.uniform1f(ULOC.nsq, nsq);
        gl.uniform1f(ULOC.tm, t % 1000);
        gl.uniform3f(ULOC.wob, wobX, wobY, wobT);
        gl.uniform3fv(ULOC['mk[0]'], marks);
        gl.uniform4f(ULOC.emo, emo[0], emo[1], emo[2], emo[3]);
        gl.uniform2f(ULOC.nose, P[0].o[0], P[0].o[1]);
        gl.uniform2f(ULOC.lipU, P[1].o[0], P[1].o[1]);
        gl.uniform2f(ULOC.lipL, P[2].o[0], P[2].o[1]);
        gl.uniform2f(ULOC.chin, P[3].o[0], P[3].o[1]);
        gl.uniform2f(ULOC.eyeP, eye[0], eye[1] - (free ? 0 : 4.9 * br * Math.max(0, 1 - dist / 200)));

        wAcc += dt;
        if (wAcc > 0.12) {
            wAcc = 0;
            tx.save(); tx.globalAlpha = 1; tx.globalCompositeOperation = 'destination-out';
            tx.fillStyle = 'rgba(0,0,0,.022)'; tx.fillRect(-200, -100, 1744, 1000); tx.restore();
        }
        tx.globalCompositeOperation = 'lighter';
        mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.fillStyle = '#000'; mx.fillRect(-200, -100, 1744, 1000);
        drops = drops.filter(p => (p.life -= dt) > 0 && p.y < 900);
        for (const p of drops) if (p.y >= 748) { onSplash(p.x, p.r); p.life = 0; }
        for (const p of drops) {
            if (p.kind === 2) { p.v += 650 * dt; p.y += p.v * dt; p.tail.push([p.x, p.y]); if (p.tail.length > 5) p.tail.shift(); }
            else {
                const stick = 0.25 + 0.75 * Math.pow(Math.sin(t * 1.7 + p.ph), 2);
                p.v = Math.min(p.kind === 1 ? 130 : 52, p.v + 28 * dt);
                const oy = p.y, ox = p.x, ddx = p.x - 672;
                p.y += p.v * stick * dt;
                p.x += (Math.sin(p.y * 0.045 + p.ph) * 9 + Math.sin(p.y * 0.17 + p.ph * 3) * 6 + (p.kind === 1 ? (ddx < 0 ? -9 : 9) : 0)) * dt;
                if (p.y > 360 && p.y < 445 && Math.abs(ddx) < 62) p.x += (ddx < 0 ? -55 : 55) * dt;
                p.r = Math.max(2, p.r - dt * 0.42);
                for (let k = 0; k < 3; k++) stamp(tx, 0, ox + (p.x - ox) * k / 3, oy + (p.y - oy) * k / 3, p.r * 0.55, 0.17);
                if (Math.random() < dt * 1.4) stamp(tx, 0, p.x, p.y, p.r * 0.75, 0.8);
                if (p.y > (Math.abs(p.x - 672) < 150 ? 686 : 640) || (open > 0.4 && p.y > 504 && p.y < 530 && Math.abs(p.x - 672) < 62)) { p.kind = 2; p.v = 15; p.life = 1.4; }
            }
        }
        mx.globalCompositeOperation = 'lighter'; mx.globalAlpha = 1; mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(trailC, 0, 0); mx.setTransform(0.5, 0, 0, 0.5, 100, 50);
        if (!free) ropes.forEach(r => { if (!r.pb && r.ch === 2) draw2DRope(r); });
        for (const p of drops) {
            const a = Math.min(1, p.life);
            p.tail.forEach((q, i) => stamp(mx, 2, q[0], q[1], p.r * (0.25 + i * 0.1), 0.45 * a));
            stamp(mx, p.kind === 2 ? 2 : 0, p.x, p.y, p.r, 0.85 * a);
            stamp(mx, p.kind === 2 ? 2 : 0, p.x, p.y - p.r * 0.8, p.r * 0.65, 0.5 * a);
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, wtex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mapC);
        gl.activeTexture(gl.TEXTURE0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        wallCanvasTex.needsUpdate = true;

        WUNIF.br.value = br;
        WUNIF.dent.value = dent;
        WUNIF.mouth.value = open;
        WUNIF.out_.value = out;
        WUNIF.poke.value.set(poke[0], poke[1]);
        WUNIF.pull.value.set((eye[0] - 672) * pk, (eye[1] - 270) * pk);
        WUNIF.nose.value.set(P[0].o[0], P[0].o[1]);
        WUNIF.lipU.value.set(P[1].o[0], P[1].o[1]);
        WUNIF.lipL.value.set(P[2].o[0], P[2].o[1]);
        WUNIF.chin.value.set(P[3].o[0], P[3].o[1]);

        if (free && !mode && !inHand && !eyeTaken) {
            hand.updateWorldMatrix(true, false);
            eye3.getWorldPosition(_tmpWorld);
            _fly0.copy(hand.worldToLocal(_tmpWorld));
            _flyT = 0;
            inHand = true;
            hand.visible = true;
            if (typeof showScreenMessage === 'function') showScreenMessage("GÖZÜ ALDIN! KORKU ÇARKINA GÖTÜR.");
        }
        const shown = out > 0.3;
        eye3.visible = shown && !inHand && !eyeTaken;
        if (eye3.visible) {
            const gpos = W3(eye[0], eye[1]);
            const tr = free ? 0 : Math.max(0, dist - 100) / 245 * 0.022;
            gpos.z = Math.min(1, dist / 130) * 1.05;
            gpos.x += Math.sin(t * 47) * tr;
            gpos.y += Math.sin(t * 61) * tr;
            if (_wasShown) eye3.position.lerp(gpos, 1 - Math.exp(-dt * 22)); else eye3.position.copy(gpos);
            eye3.lookAt(camera.position);
            eye3.rotateY(look[0] * 0.015 - (eye[0] - 672) * 0.001);
            eye3.rotateX(look[1] * 0.015 - (eye[1] - 270) * 0.001);
        }

        _flyT = Math.min(1, _flyT + dt * 1.7);
        const fk = Math.pow(1 - _flyT, 3);
        eyeH.position.copy(_fly0).multiplyScalar(fk);
        eyeH.position.y += Math.sin(_flyT * Math.PI) * 0.1;
        eyeH.scale.setScalar(1 + 3.4 * fk);
        eyeH.rotation.set(look[1] * 0.025 + fk * 2, look[0] * 0.025, 0);
        hand.position.y = -0.27 + Math.sin(t * 1.8) * 0.006 - Math.sin(_flyT * Math.PI) * 0.03;

        const A0 = W3(672, 270); A0.z = hfDyn(672, 270) + 0.08;
        let Cpos = eye3.position, Cquat = eye3.quaternion, cScale = 1;
        if (inHand) {
            eyeH.getWorldPosition(_tmpWorld);
            _tmpWorld.applyMatrix4(_invRoot);
            Cpos = _tmpWorld;
            eyeH.getWorldQuaternion(_tmpQuat);
            livingRoot.getWorldQuaternion(_invRootQuat).invert();
            Cquat = _tmpQuat.premultiply(_invRootQuat);
            cScale = (eyeH.scale.x * 0.12) / 0.53;
        }
        const healed = !inHand && !free && dist < 40;
        const hideEye = free || inHand || eyeTaken;
        for (let i = 0; i < 8; i++) nextPress[i].z = 0;

        strands.forEach((st, si) => {
            const hideStrand = hideEye && st.type === 2;
            st.mesh.visible = shown && !hideStrand;
            if (!shown) { st.tear = st.neck = st.broke = 0; st.fib.visible = false; st.cut = false; if (st.modeIdx !== 0) { st.mesh.geometry.setIndex(ixFull); st.modeIdx = 0; } return; }
            if (hideStrand) { st.fib.visible = false; return; }
            const A = A0.clone().add(st.s);
            const B = st.e.clone().multiplyScalar(cScale).applyQuaternion(Cquat).add(Cpos);
            if (!_wasShown) { st.p.forEach((p, i) => { p.copy(A).lerp(B, i / (NS - 1)); st.o[i].copy(p); }); collideWall(st, st.p, st.o, NS - 1, cScale, dt, false, null, 0, 0, 0); st.o.forEach((o, i) => o.copy(st.p[i])); }
            if (healed) { st.cut = false; st.tear = st.neck = st.broke = 0; }
            else if (!st.cut) {
                const lim = Math.min(st.snap, 345), over = dist - lim;
                if (over > 0) st.tear += dt * (1.5 + over / 50);
                const wnt = Math.min(1, Math.max(0, (dist - lim * 0.55) / (lim * 0.45)) * 0.6 + st.tear * 0.4);
                st.neck += (wnt - st.neck) * (1 - Math.exp(-dt * 14));
                if (free || st.tear >= 1) {
                    st.cut = true; st.neck = 0; bleed(st.p[M], 5);
                    if (!free) { eye[0] += (eye[0] - 672) / (dist || 1) * 7; eye[1] += (eye[1] - 270) / (dist || 1) * 7; }
                    for (let i = 1; i < NS - 1; i++) {
                        const end = st.p[i <= M ? 0 : NS - 1], ww = i <= M ? i / M : (NS - 1 - i) / (NS - 2 - M);
                        fd.subVectors(end, st.p[i]).normalize().multiplyScalar(0.055 * ww);
                        fd.x += (Math.random() - 0.5) * 0.035 * ww;
                        fd.y += (Math.random() - 0.5) * 0.035 * ww;
                        fd.z += 0.02 * ww;
                        st.o[i].copy(st.p[i]).sub(fd);
                    }
                }
            }
            const wantMode = !st.cut ? 0 : (hideEye ? 2 : 1);
            if (st.modeIdx !== wantMode) { st.mesh.geometry.setIndex(wantMode === 0 ? ixFull : wantMode === 2 ? ixSock : ixCut); st.modeIdx = wantMode; }
            let assignPress = null;
            if (si === 0) assignPress = po_ => { Object.assign(nextPress[0], po_); };
            else if (si >= 1 && si <= 4) assignPress = po_ => { Object.assign(nextPress[si], po_); };
            simStrand(st, A, B, cScale, dt, hideEye, poke[0], poke[1], dent, assignPress);
            simFibres(st, cScale, hideEye);
            if (si === 0 && st.cut) {
                [3, 5, M].forEach((ni, k) => {
                    const p = st.p[ni], ix = p.x / W * W0 + 672, iy = (1 - p.y / H) * H0, er = Math.hypot((ix - 672) / 68, (iy - 270) / 62);
                    if (ix >= 0 && ix <= W0 && iy >= 0 && iy <= H0 && er > 0.78) {
                        const sz = hfDyn(ix, iy), nr = nodeRad(st, ni, cScale), gap = p.z - (sz + nr * 0.85);
                        if (gap < 0.07) nextPress[5 + k] = { x: ix, y: iy, z: Math.min(0.105, Math.max(0.02, 0.07 - gap) * 1.1), w: 28 + nr * 170 };
                    }
                });
            }
        });

        const pkL = 1 - Math.exp(-dt * 10);
        for (let i = 0; i < 8; i++) {
            const tg_ = nextPress[i], pr_ = pressArr[i];
            if (tg_.z > 0.001) { pr_.x += (tg_.x - pr_.x) * pkL; pr_.y += (tg_.y - pr_.y) * pkL; pr_.z += (tg_.z - pr_.z) * pkL; pr_.w += (tg_.w - pr_.w) * pkL; }
            else pr_.z *= Math.exp(-dt * 8);
        }

        if (free && !_wasFree) bleed(new V(A0.x, A0.y, Math.max(0.35, A0.z + 0.45)), 14);
        _wasShown = shown;
        _wasFree = free;

        for (const m of blood) {
            const vel = m.userData.vel;
            if (vel) {
                vel.y -= 9 * dt;
                m.position.addScaledVector(vel, dt);
                if (m.position.y <= 0.006) {
                    m.position.y = 0.006;
                    const z = m.scale.x * 2.8;
                    m.scale.set(z, 0.18, z);
                    m.userData.vel = null;
                }
            }
        }

        if (inHand && t > dripT && gameState === 'EXTRA_ROOM_2') {
            hand.getWorldPosition(_tmpWorld);
            _tmpWorld.applyMatrix4(_invRoot);
            spawnDrop(_tmpWorld.x, _tmpWorld.y - 0.15, _tmpWorld.z, 0, 0, 0, true);
            dripT = t + 0.6;
        }

        floorMat.uniforms.time.value = t;
        for (let i = 0; i < PN; i++) {
            const q = ps[i];
            if (!q) continue;
            q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
            if (q.y < 0) {
                if (q.wet) {
                    soak(q.x, q.z, 0.13);
                    addRipple(q.x, q.z);
                    for (let k = 0; k < 8; k++) spawnDrop(q.x, 0.02, q.z, (Math.random() - 0.5) * 0.8, 0.4 + Math.random(), (Math.random() - 0.5) * 0.8, false, 0.008);
                }
                ps[i] = null; dmObj.scale.setScalar(0);
            } else {
                velV.set(q.vx, q.vy, q.vz);
                const stf = 1 + Math.min(2.5, velV.length() * 0.55);
                dmObj.position.set(q.x, q.y, q.z);
                dmObj.quaternion.setFromUnitVectors(upV, velV.lengthSq() > 1e-6 ? velV.normalize() : upV);
                dmObj.scale.set(q.s / Math.sqrt(stf), q.s * stf, q.s / Math.sqrt(stf));
            }
            dmObj.updateMatrix();
            pts.setMatrixAt(i, dmObj.matrix);
        }
        pts.instanceMatrix.needsUpdate = true;

        floorMat.uniforms.lampInt.value = housePowerOn ? baseLampIntensity : 0;
    }

    window.livingRoom = {
        update: updateLiving,
        onMouseDown(e) {
            if (e.button !== 0 || gameState !== 'EXTRA_ROOM_2') return false;
            const p = hitFace(12.0);
            if (!p) return false;
            _pointerDown = true;
            simDown(p[0], p[1]);
            return true;
        },
        onMouseMove() {
            if (gameState !== 'EXTRA_ROOM_2') return;
            const p = hitFace(12.0);
            if (p) { simMove(p[0], p[1]); _isHovering = true; }
            else if (_pointerDown && mode === 'eye') {
                livingRoot.updateMatrixWorld(true);
                _invRoot.copy(livingRoot.matrixWorld).invert();
                raycaster.setFromCamera(_rayCenter, camera);
                _localRay.copy(raycaster.ray).applyMatrix4(_invRoot);
                if (_localRay.direction.z < -0.01) {
                    const k = (eye3.position.z - _localRay.origin.z) / _localRay.direction.z;
                    const px = THREE.MathUtils.clamp((_localRay.origin.x + _localRay.direction.x * k) / W * W0 + 672, 0, W0);
                    const py = THREE.MathUtils.clamp((1 - (_localRay.origin.y + _localRay.direction.y * k) / H) * H0, 0, H0);
                    simMove(px, py);
                }
            }
        },
        onMouseUp() {
            if (!_pointerDown && !mode) return;
            _pointerDown = false;
            simUp();
        },
        consumeEye() {
            if (!inHand) return false;
            inHand = false;
            eyeTaken = true;
            hand.visible = false;
            eye3.visible = false;
            free = true;
            out = 1;
            eye[0] = 672;
            eye[1] = -500;
            ropes = [];
            return true;
        },
        isHoldingEye() { return inHand && !eyeTaken; },
        isInteracting() { return _pointerDown || mode !== null; }
    };
}
