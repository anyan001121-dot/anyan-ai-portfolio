import * as T from "three";
import {group,mesh,oval,paint,stroke,type XYZ} from "./model-kit";

// Tapered locks with an elliptical cross section along a curved centre line.
function lock(parent:T.Group, mat:T.Material, points:XYZ[], widths:number[], depth:number) {
  const pos:number[]=[], indices:number[]=[];
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const count=38, segments=20;
  for(let i=0;i<=count;i++){
    const t=i/count, p=path.getPoint(t), tangent=path.getTangent(t);
    const side=new T.Vector3(-tangent.y,tangent.x,0).normalize();
    const forward=new T.Vector3().crossVectors(tangent,side).normalize();
    const f=t*(widths.length-1), n=Math.min(widths.length-2,Math.floor(f));
    const r=T.MathUtils.lerp(widths[n],widths[n+1],f-n);
    for(let j=0;j<segments;j++){
      const angle=Math.PI*2*j/segments;
      const v=p.clone().addScaledVector(side,r*Math.cos(angle)).addScaledVector(forward,depth*r*Math.sin(angle));
      pos.push(v.x,v.y,v.z);
      if(i<count){
        const a=i*segments+j,b=i*segments+(j+1)%segments;
        indices.push(a,b,a+segments,b,b+segments,a+segments);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
  mesh(parent,geo,mat);
}

export function xiaoAn(owner:T.Group) {
  const figure=group(owner,-.52,0,1.3);
  const hair=paint("#532d25",.38), light=paint("#683a2d",.37), deep=paint("#38201e",.52);
  const skin=paint("#ffbd91",.62), rose=paint("#ff877c",.7), ink=paint("#2b171b",.24);
  const shirt=paint("#aa92df",.56), trim=paint("#745192",.55), glint=new T.MeshBasicMaterial({color:0xffffff});
  const head=group(figure,0,.193,.12);
  oval(head,deep,0,-.08,-.28,1.02,.92,.595,48);
  oval(head,hair,0,.21,-.087,1.025,.948,.77,52);
  // Long hair behind the ears, two softer flicks at the shoulders.
  for(const s of [-1,1]){
    lock(head,hair,[[.5*s,.82,-.26],[s*.86,.34,-.16],[s*.89,-.42,-.19],[s*.94,-.84,-.19],[s*1.14,-1.03,-.21],[s*.51,-1.19,-.1]],[.05,.2,.26,.27,.15,.025],1.28);
    lock(head,light,[[s*.79,.28,.05],[s*.92,-.17,.12],[s*.91,-.6,.1],[s*1.08,-.87,.07],[s*.93,-1.05,.02]],[.02,.16,.15,.112,.005],1.02);
    oval(head,skin,s*.82,-.15,.12,.17,.206,.11);
    oval(head,rose,s*.865,-.15,.212,.074,.097,.022);
  }
  oval(head,skin,0,-.01,.108,.881,.803,.713,60);
  // The face details follow the curvature of the sculpt.
  const surface=(x:number,y:number)=>.108+.713*Math.sqrt(Math.max(.01,1-(x/.881)**2-((y+.01)/.803)**2));
  const eyes:T.Group[]=[];
  for(const s of [-1,1]){
    const x=s*.357,y=-.094;
    const eye=group(head,x,y,surface(x,y));
    eye.rotation.y=.35*s;eye.rotation.x=.075;
    oval(eye,ink,0,0,.004,.079,.119,.052);
    oval(eye,glint,-.021,.044,.053,.019);
    eyes.push(eye);
    const cheek=oval(head,rose,.527*s,-.257,surface(.527,-.257)+.002,.117,.054,.013);
    cheek.rotation.order="YXZ";cheek.rotation.y=.59*s;cheek.rotation.x=.31;
    const brow:XYZ[]=[.237,.302,.384,.461].map((x,i)=>{
      const h=[.133,.163,.17,.151][i];return [x*s,h,surface(x,h)+.008];
    });
    stroke(head,hair,brow,.018);
  }
  oval(head,skin,0,-.208,surface(0,-.208)-.009,.057,.044,.044);
  const smile:XYZ[]=[-.148,-.08,0,.08,.148].map((x,i)=>{
    const y=[-.323,-.382,-.396,-.382,-.323][i];return [x,y,surface(x,y)+.007];
  });
  stroke(head,paint("#863d37"),smile,.022);
  for(const s of [-1,1])oval(head,"#863d37",.148*s,-.323,surface(.148,-.323)+.008,.022);
  // Side-swept fringe and a loose curl at the parting.
  lock(head,light,[[.24,.81,.19],[.04,.786,.494],[-.31,.616,.534],[-.58,.383,.489],[-.822,.15,.314],[-.841,-.29,.21]],[.065,.233,.264,.217,.111,.003],.77);
  lock(head,hair,[[.17,.78,.26],[-.17,.867,.284],[-.564,.687,.27],[-.808,.384,.191],[-.94,-.035,.162]],[.05,.214,.205,.157,.012],.88);
  lock(head,hair,[[.083,.808,.292],[.29,.702,.54],[.565,.477,.505],[.803,.233,.343],[.854,-.186,.261]],[.056,.219,.213,.128,.004],.73);
  lock(head,light,[[.136,.859,.255],[.47,.816,.301],[.72,.579,.32],[.863,.287,.25],[.96,-.077,.177]],[.05,.17,.18,.13,.01],.76);
  lock(head,hair,[[-.03,.96,-.09],[.04,1.13,-.04],[.244,1.24,.014],[.401,1.17,.03]],[.047,.062,.032,.003],.91);
  const daisy=group(head,.758,.437,.551);
  daisy.rotation.y=.62;daisy.rotation.x=-.3;
  for(let i=0;i<6;i++) {
    const petal=group(daisy);petal.rotation.z=i*Math.PI/3;
    oval(petal,"#fff8df",0,.101,0,.061,.092,.047,16);
  }
  oval(daisy,"#ff9b27",0,0,.039,.079,.079,.052);
  // The torso is tucked behind the lower lip of the picture tube.
  oval(figure,skin,0,-.633,.13,.241,.374,.215);
  const torso=oval(figure,shirt,0,-1.137,.109,.7,.502,.396);
  // Curve the bottom of the shirt into the display so it ends at the glass.
  const vertex=torso.geometry.getAttribute("position");
  for(let i=0;i<vertex.count;i++){
    const cut=Math.max(0,-vertex.getY(i));
    vertex.setZ(i,vertex.getZ(i)-4.5*cut);
  }
  torso.geometry.computeVertexNormals();
  oval(figure,trim,0,-.716,.196,.275,.093,.239);
  oval(figure,skin,0,-.674,.199,.233,.098,.202);
  stroke(figure,deep,[[.412,-.761,.28],[.236,-.918,.456],[.035,-1.109,.492],[-.112,-1.252,-.079]],.048);
  oval(figure,shirt,.563,-1.091,.045,.276,.323,.32).rotation.z=.34;
  // Resting hand, thumb and knuckles over the frame.
  const rest=group(figure,.692,-1.1,.38);
  oval(rest,skin,0,0,0,.241,.156,.162);
  for(let i=-1;i<=1;i++) oval(rest,skin,.108*i,-.058,.096,.073,.118-.016*Math.abs(i),.068,20);
  oval(rest,skin,-.191,0,.033,.1,.086,.093);
  const arm=group(figure,-.475,-.936,.18);
  oval(arm,shirt,-.2,0,0,.32,.231,.277).rotation.z=-.42;
  stroke(arm,skin,[[-.316,-.035,.035],[-.713,-.034,.215],[-.795,.104,.348],[-.816,.424,.525]],.139);
  const wrist=group(arm,-.81,.405,.522);
  oval(wrist,skin,0,.16,.02,.209,.231,.128);
  for(let i=0;i<4;i++){
    const p=group(wrist,(i-1.5)*.084,.241,.017);p.rotation.z=(1.5-i)*.205;
    oval(p,skin,0,.075,0,.055,[.175,.224,.233,.195][i],.057,20);
  }
  oval(wrist,skin,.166,.151,.018,.079,.164,.078,24).rotation.z=-.85;
  return {figure,head,eyes,wrist};
}
