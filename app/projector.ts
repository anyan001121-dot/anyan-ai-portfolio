import * as T from "three";
import {group,mesh,oval,drum,ring,plate,block,paint,texture,decal,studio} from "./model-kit";
import {xiaoAn} from "./xiao-an";

const tau=2*Math.PI;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const cubic=(x:number)=>1-(1-clamp(x))**3;
const screenWidth=3.365,screenHeight=2.414;

function machine(root:T.Group) {
  const cream=paint("#fff2d6",.33), biscuit=paint("#bca687",.49), black=paint("#202331",.47),
    silver=paint("#dedfdf",.23,.84),graphite=paint("#343947",.27,.45),
    blue=paint("#506a92",.33,.24),enamel=paint("#849ec2",.3,.25), orange=paint("#ff6028",.29);
  const hits:T.Object3D[]=[];
  // Two enamel spools with drilled flanges, hubs and wound film.
  function reel(x:number,y:number,r:number) {
    const spool=group(root,x,y,-.17);
    spool.scale.setScalar(r);
    const flange=new T.Shape();flange.absarc(0,0,.96,0,tau,false);
    for(let i=0;i<5;i++){
      const cut=new T.Path(), a=tau*i/5+.28;
      cut.absarc(.574*Math.cos(a),.574*Math.sin(a),.245,0,tau,true);flange.holes.push(cut);
    }
    const geo=new T.ExtrudeGeometry(flange,{depth:.054,bevelSegments:3,bevelThickness:.018,bevelSize:.02,curveSegments:32});
    mesh(spool,geo,enamel,0,0,.124);
    mesh(spool,geo,blue,0,0,-.191);
    drum(spool,black,0,0,0,.925,.2);
    ring(spool,blue,0,0,.155,.96,.024);
    ring(spool,silver,0,0,.174,.973,.012);
    for(const rad of [.14,.18,.21])ring(spool,blue,0,0,.184,rad,.017);
    drum(spool,graphite,0,0,.224,.165,.086);
    drum(spool,silver,0,0,.26,.115,.104);
    drum(spool,black,0,0,.315,.046,.006);
    return spool;
  }
  const spools=[reel(-1.04,2.035,.989),reel(.853,1.97,.835)];
  block(root,blue,0,1.715,-.204,4.104,.198,.781,.096);
  block(root,graphite,0,1.794,-.183,3.874,.102,.492,.048);
  block(root,blue,0,0,-.271,5.25,3.406,1.722,.361);
  plate(root,graphite,0,0,.481,5.256,3.393,.122,.398,.046);
  plate(root,biscuit,0,0,.595,5.286,3.423,.128,.401,.064);
  plate(root,cream,0,0,.792,5.307,3.465,.373,.42,.167);
  plate(root,biscuit,-.493,.03,1.14,3.924,2.926,.02,.405,.033);
  plate(root,graphite,-.493,.03,1.185,3.882,2.895,.072,.428,.079);
  plate(root,black,-.493,.03,1.291,3.632,2.66,.018,.391,.052);
  plate(root,"#0c1121",-.493,.03,1.344,3.457,2.514,.024,.37,.025);
  const glass=plate(root,new T.MeshBasicMaterial(),-.493,.026,1.39,screenWidth,screenHeight,.012,.327,0);
  const g=glass.geometry, pos=g.getAttribute("position"),uv=g.getAttribute("uv");
  for(let i=0;i<pos.count;i++) uv.setXY(i,pos.getX(i)/screenWidth+.5,pos.getY(i)/screenHeight+.5);
  hits.push(glass);
  // Landing pads, rubber feet and side cooling fins.
  for(const s of [-1,1]){
    for(const z of [-.61,.71]) {
      block(root,graphite,s*1.889,-1.763,z,.789,.26,.49,.11);
      block(root,black,s*1.889,-1.872,z,.723,.108,.475,.051);
    }
    const side=group(root,2.625*s,0,-.24);side.rotation.y=s*Math.PI/2;
    for(let i=0;i<8;i++){
      plate(side,black,0,.875-.164*i,.004,.849,.076,.008,.036,.007);
      block(side,"#7289ac",0,.847-.164*i,.012,.776,.01,.018,.004);
    }
    drum(side,graphite,.161,-.91,.013,.124,.044);
    ring(side,silver,.161,-.91,.043,.088,.016);
    drum(side,"#111521",.161,-.91,.05,.058,.013);
    for(const j of [-1,1]) {
      drum(root,biscuit,s*2.345,1.434*j,1.146,.058,.013);
      drum(root,silver,s*2.345,1.434*j,1.153,.047,.013);
      block(root,graphite,s*2.345,1.434*j,1.161,.066,.013,.004,.001).rotation.z=s*.815;
    }
  }
  // Dial with a milled edge and calibrated scale.
  const panel=group(root,1.96,0,1.15);
  const legend=texture(370,1036,c=>{
    c.lineCap="round";c.strokeStyle="#393d43";c.fillStyle="#353d4c";c.lineWidth=4;
    for(let i=0;i<=24;i++) {
      const t=(.79+i*1.42/24)*Math.PI;
      c.beginPath();c.moveTo(185+149*Math.cos(t),300+149*Math.sin(t));
      const r=i%6===0?174:160;c.lineTo(185+r*Math.cos(t),300+r*Math.sin(t));c.stroke();
    }
    c.textAlign="center";c.font="bold 32px monospace";c.fillText("CH",185,479);
    c.font="italic 900 68px Helvetica";c.fillStyle="#354d71";c.fillText("AY",165,92);
    c.fillStyle="#ff5c22";c.fillRect(219,70,19,19);
    for(let j=0;j<5;j++)for(let i=0;i<9;i++){
      c.beginPath();c.arc(60+31*i,789+33*j,9,0,tau);c.fillStyle="#b6ae99";c.fill();
      c.beginPath();c.arc(60+31*i,787+33*j,7.6,0,tau);c.fillStyle="#313138";c.fill();
    }
  });
  decal(panel,0,0,.002,1.05,2.94,legend);
  const dial=group(panel,0,.618,0);
  drum(dial,biscuit,0,-.018,.019,.402,.036);
  drum(dial,black,0,0,.058,.379,.076);
  hits.push(drum(dial,blue,0,0,.195,.346,.257));
  for(let i=0;i<44;i++) {
    const n=group(dial); n.rotation.z=tau*i/44;
    mesh(n,new T.BoxGeometry(.02,.022,.189),enamel,0,.343,.201);
  }
  ring(dial,enamel,0,0,.313,.317,.029);
  drum(dial,blue,0,0,.323,.32,.034);
  ring(dial,graphite,0,0,.345,.258,.007);
  block(dial,cream,0,.206,.348,.039,.18,.021,.009);
  const switchBase=group(panel,0,-.287,.008);
  plate(switchBase,biscuit,0,0,.005,.802,.357,.014,.15,.018);
  plate(switchBase,graphite,0,0,.025,.762,.312,.035,.126,.011);
  const play=plate(switchBase,orange,-.164,0,.117,.389,.262,.064,.092,.043);
  hits.push(play);
  const triangle=new T.Shape();
  triangle.moveTo(-.034,-.064);triangle.lineTo(.065,0);triangle.lineTo(-.034,.064);
  mesh(switchBase,new T.ShapeGeometry(triangle),cream,-.17,.003,.195);
  drum(switchBase,black,.185,0,.069,.081,.055);
  oval(switchBase,new T.MeshBasicMaterial({color:"#ff722e"}),.185,0,.096,.056,.056,.03);
  decal(panel,.185,-.287,.137,.45,.45,texture(128,128,c=>{
    const radial=c.createRadialGradient(64,64,1,64,64,63);
    radial.addColorStop(0,"#fffbbb");radial.addColorStop(.31,"#ff722eb0");radial.addColorStop(1,"#ff590000");
    c.fillStyle=radial;c.fillRect(0,0,128,128);
  }));
  return {spools,dial,glass,hits};
}

function screens(refresh:()=>void) {
  const frames:T.CanvasTexture[]=[];
  function render(frame:number,photo?:HTMLImageElement){
    return texture(840,600,c=>{
      const g=c.createLinearGradient(0,0,0,600);
      g.addColorStop(0,"#458ad2");g.addColorStop(.66,"#9cdcff");g.addColorStop(1,"#e1f4ff");c.fillStyle=g;c.fillRect(0,0,840,600);
      // A soft sky painted directly onto the curved viewer.
      c.fillStyle="#fffef3";
      for(const [x,y,r] of [[-8,292,79],[63,322,54],[114,343,39],[720,230,41],[784,212,59],[846,195,84],[738,538,73],[827,507,89],[41,556,116],[137,563,59]]){
        c.beginPath();c.arc(x,y,r,0,tau);c.fill();
        c.fillRect(x-r,y,r*2,r*.76);
      }
      for(const [x,y,r] of [[142,130,16],[101,159,8],[702,112,25],[754,86,10],[689,351,13]]){
        c.save();c.translate(x,y);c.beginPath();
        for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.moveTo(0,0);c.lineTo(r,0);c.quadraticCurveTo(2,2,0,r);c.fill();}
        c.restore();
      }
      if(photo){
        const scale=Math.max(840/photo.width,600/photo.height);
        c.drawImage(photo,(840-photo.width*scale)/2,(600-photo.height*scale)/2,photo.width*scale,photo.height*scale);
      }
      if(frame===1||frame===2) {
        c.fillStyle=frame===1?"#172944":"#586e93";c.fillRect(0,0,840,600);
        c.fillStyle="#ff7842";c.beginPath();c.arc(87,87,13,0,tau);c.fill();
        c.fillStyle="#fffce8";c.font="bold 31px monospace";c.fillText(frame===1?"00:01:00   OCR":"STEP  01 / 03",121,98);
        c.font="bold 68px Helvetica, sans-serif";c.fillText(frame===1?"Video Evidence":"FocusFlow",66,244);
        c.fillText(frame===1?"Agent":"先做一小步。",66,325);
        for(let i=0;i<84;i++){
          const h=frame===1?10+Math.abs(Math.sin(i*.18)*Math.sin(i*42))*103:14;
          c.fillStyle=i<32?"#ff7741":"#dfeafa";c.fillRect(71+i*8.4,465-h/2,4.25,h);
        }
      }
      const vignette=c.createRadialGradient(414,275,208,416,288,526);
      vignette.addColorStop(0,"#11224700");vignette.addColorStop(.8,"#11224712");vignette.addColorStop(1,"#13132cb0");
      c.fillStyle=vignette;c.fillRect(0,0,840,600);
      c.fillStyle="rgba(13,25,78,.055)";for(let i=0;i<600;i+=5)c.fillRect(0,i,840,1);
      const shine=c.createLinearGradient(0,0,185,225);shine.addColorStop(0,"#ffffff66");shine.addColorStop(.85,"#ffffff08");shine.addColorStop(1,"#ffffff00");
      c.fillStyle=shine;c.fillRect(0,0,840,600);
    });
  }
  for(let i=0;i<5;i++)frames.push(render(i));
  let live=true;
  const loaded=[true,true,true,false,false];
  ["./photos/winter-coast-camera.jpg","./photos/pantheon-dome.jpg"].forEach((url,i)=>{
    const photo=new Image();
    photo.onload=()=>{
      if(!live)return;
      frames[i+3].dispose();frames[i+3]=render(i+3,photo);loaded[i+3]=true;refresh();
    };
    photo.src=url;
  });
  return {frames,loaded,dispose(){live=false;frames.forEach(t=>t.dispose());}};
}

export type Player = {
  guide:(out:boolean)=>void; choose:(i:number)=>void; replay:()=>void; skip:()=>void;
  pick:(x:number,y:number)=>"dial"|"screen"|"body";
  pose:(yaw:number,pitch:number)=>void; dispose:()=>void;
};
export function mountProjector(canvas:HTMLCanvasElement,auto:boolean,reduced:boolean,done:()=>void,failed:()=>void):Player {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.1,65);
  camera.position.set(0,0,14.45);
  const key=studio(scene),root=group(scene),body=machine(root),an=xiaoAn(root);
  let live=true,visible=true,frame=0,started=-1,change=-2000,index=0,opening=auto;
  let yaw=0,pitch=0,actualYaw=0,actualPitch=0,previousAngle=0,angle=0;
  let last=0;
  const display=body.glass.material as T.MeshBasicMaterial;
  let guideOut=false;
  // Open the projector iris over the round skylight in the first photograph.
  const aperture={value:1};
  display.onBeforeCompile=shader=>{
    shader.uniforms.aperture=aperture;
    shader.fragmentShader="uniform float aperture;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      vec2 uv0=(vMapUv - vec2(.51,.56))*vec2(1.4,1.);
      float radius=length(uv0);
      float opening=smoothstep(radius-.018,radius+.018,aperture);
      vec3 light=vec3(1.,.24,.035)*(1.-smoothstep(.012,.036,radius));
      diffuseColor.rgb=mix(vec3(.006,.009,.019)+light,diffuseColor.rgb,opening);
    `);
  };
  const screen=screens(request);
  const observer=new ResizeObserver(resize);
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const pixelRatio=Math.min(2,devicePixelRatio,1400/w);
    renderer.setSize(Math.round(w*pixelRatio),Math.round(h*pixelRatio),false);
    camera.aspect=w/h;
    camera.fov=2*Math.atan(Math.max(5.93,7.05/camera.aspect)/(2*camera.position.z))*180/Math.PI;
    camera.updateProjectionMatrix();request();
  }
  function request(){
    if(!frame&&live&&visible)frame=requestAnimationFrame(draw);
  }
  function finish(){
    if(!opening)return;
    opening=false;done();
  }
  function draw(now:number) {
    frame=0;if(!live||!visible)return;
    if(started<0)started=now;
    const dt=Math.max(.001,Math.min(.1,(now-last)/1000));last=now;
    const t=opening?(now-started)/1000:4;
    if(t>=3.65)finish();
    const settle=cubic((t-.05)/1.44), entrance=clamp((t-1.94)/.74);
    const turn=reduced?1:cubic((now-change)/540);
    const damp=reduced?1:1-Math.exp(-13*dt);
    actualYaw+=(yaw-actualYaw)*damp;actualPitch+=(pitch-actualPitch)*damp;
    root.rotation.order="YXZ";
    root.rotation.set(.144+actualPitch+.065*(1-settle),-.415+actualYaw+.49*(1-settle),.049-.135*(1-settle)-.046*Math.sin(turn*Math.PI));
    root.position.set(.13,-.446+.091*Math.sin(entrance*Math.PI*2),0);
    root.scale.setScalar(1-.02*(1-settle)+.024*Math.sin(turn*Math.PI));
    aperture.value=clamp((t-.12)/.5)**2*1.1-.018;
    const portrait=index===5;
    const travel=(t<1.03&&screen.loaded[4])||!screen.loaded[3]?4:3;
    const which=portrait?0:opening&&t<1.98?travel:index;
    if(display.map!==screen.frames[which]){
      display.map=screen.frames[which];display.needsUpdate=true;
    }
    const switchTime=Math.min(Math.abs(t-1.03),Math.abs(t-1.98));
    display.color.setScalar(.29+.71*cubic(t/.55)+.65*Math.max(0,1-switchTime/.124)+.32*Math.sin(turn*Math.PI));
    an.figure.visible=which===0 && entrance>0 && !guideOut;
    const rise=1+2.35*(entrance-1)**3+1.35*(entrance-1)**2;
    an.figure.scale.setScalar(.85*rise);
    an.figure.position.set(-.37,-.074-.81*(1-rise),1.445);
    an.head.rotation.set(-.035+.13*(1-rise),.254-actualYaw*.4,-.154+.07*Math.sin(entrance*tau));
    const wave=clamp((t-2.37)/1.2);
    an.wrist.rotation.z=.24+.57*Math.sin(wave*Math.PI*5)*Math.sin(wave*Math.PI);
    for(const eye of an.eyes)eye.scale.y=1-.96*Math.max(0,1-Math.abs(t-2.93)/.082);
    body.dial.rotation.z=.94-index*.61+.35*(1-turn);
    angle=previousAngle+(index-previousAngle)*turn;
    body.spools.forEach((s,i)=>s.rotation.z=.39*i-((i?1.18:1)*((1-cubic(t/3.62))*7+angle*1.4)));
    // A standalone bust for the small guide, rendered from the same model.
    if(portrait){
      root.children.forEach(child=>{child.visible=child===an.figure;});
      root.scale.setScalar(1.62);
      root.rotation.set(.07,-.2,0);
      root.position.set(1.28,.19,0);
    }
    renderer.render(scene,camera);
    if(opening||turn<1||Math.abs(yaw-actualYaw)+Math.abs(pitch-actualPitch)>.0005)request();
  }
  function lost(e:Event){e.preventDefault();live=false;failed();}
  canvas.addEventListener("webglcontextlost",lost);
  const viewport=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(visible)request();else finish();
  });
  observer.observe(canvas);viewport.observe(canvas);
  resize();cancelAnimationFrame(frame);frame=0;
  draw(performance.now());
  // Compile shaders and render the first frame before timing the welcome.
  started=-1;
  return {
    guide(out){guideOut=out;request();},
    skip(){if(opening){finish();request();}},
    choose(i){finish();previousAngle=angle;index=i;change=performance.now();request();},
    replay(){index=0;previousAngle=angle=0;opening=true;started=-1;request();},
    pose(y,p){yaw=y;pitch=p;request();},
    pick(x,y){
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),camera);
      const hit=ray.intersectObjects(body.hits,false)[0];
      if(!hit)return "body";
      return hit.object===body.glass?"screen":"dial";
    },
    dispose(){
      live=false;cancelAnimationFrame(frame);observer.disconnect();viewport.disconnect();
      canvas.removeEventListener("webglcontextlost",lost);
      screen.dispose();scene.environment?.dispose();key.shadow.dispose();
      scene.traverse(child=>{
        if(child instanceof T.Mesh){
          child.geometry.dispose();child.material.map?.dispose();child.material.dispose();
        }
      });
      renderer.dispose();
    }
  };
}
