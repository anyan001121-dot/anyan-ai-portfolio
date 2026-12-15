import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type XYZ = [number, number, number];
export type Finish = T.Material | string;

export function group(parent: T.Object3D, x=0, y=0, z=0) {
  const part = new T.Group();
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}
export function paint(color: string, roughness=.44, metalness=.04) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}
export function mesh(owner: T.Object3D, geometry: T.BufferGeometry, finish: Finish, x=0,y=0,z=0) {
  const part = new T.Mesh(geometry, typeof finish === "string" ? paint(finish) : finish);
  part.position.set(x,y,z);
  owner.add(part);
  part.receiveShadow=part.castShadow=part.material instanceof T.MeshStandardMaterial;
  return part;
}
export function oval(owner: T.Object3D, material: Finish, x:number,y:number,z:number, rx:number,ry=rx,rz=rx, quality=32) {
  const shape=mesh(owner,new T.SphereGeometry(1,quality,Math.round(quality*.67)),material,x,y,z);
  shape.scale.set(rx,ry,rz);
  return shape;
}
export function block(owner:T.Object3D,material:Finish, x:number,y:number,z:number, w:number,h:number,d:number,r:number) {
  return mesh(owner,new RoundedBoxGeometry(w,h,d,r>.1?5:2,r),material,x,y,z);
}
export function drum(owner:T.Object3D,material:Finish, x:number,y:number,z:number, r:number,d:number) {
  const part=mesh(owner,new T.CylinderGeometry(r,r,d,r>.1?64:20),material,x,y,z);
  part.rotation.x=Math.PI/2;
  return part;
}
export function ring(owner:T.Object3D,material:Finish,x:number,y:number,z:number,r:number,d:number) {
  return mesh(owner,new T.TorusGeometry(r,d,10,64),material,x,y,z);
}
export function stroke(owner:T.Object3D,mat:Finish,points:XYZ[],r:number) {
  return mesh(owner,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,10,false),mat);
}
// Rounded rectangular plates have independent corner and bevel radii.
export function plate(owner:T.Object3D,mat:Finish,x:number,y:number,z:number,w:number,h:number,d:number,r:number,b=.02) {
  const a=w/2-b, k=h/2-b, c=r-b, s=new T.Shape();
  s.moveTo(a-c,k);
  s.absarc(-a+c,k-c,c,Math.PI/2,Math.PI,false);
  s.absarc(-a+c,-k+c,c,Math.PI,1.5*Math.PI,false);
  s.absarc(a-c,-k+c,c,1.5*Math.PI,Math.PI*2,false);
  s.absarc(a-c,k-c,c,0,Math.PI/2,false);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelSegments:5,bevelSize:b,bevelThickness:b,curveSegments:12});
  return mesh(owner,g,mat,x,y,z-d/2);
}
export function texture(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void) {
  const canvas=document.createElement("canvas");
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext("2d")!;
  draw(ctx);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}
export function decal(owner:T.Object3D,x:number,y:number,z:number,w:number,h:number,map:T.Texture) {
  return mesh(owner,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
}

// Studio softboxes reflected in the enamel and the polished parts.
export function studio(scene:T.Scene) {
  const sky=texture(512,256,c=>{
    const g=c.createLinearGradient(0,0,0,256);
    for(const [p,col] of [[0,"#fafaff"],[.33,"#c0d0e8"],[.52,"#6e768a"],[.58,"#343344"],[.86,"#d1c5b7"],[1,"#e2daca"]] as const)g.addColorStop(p,col);
    c.fillStyle=g;c.fillRect(0,0,512,256);
    c.fillStyle="#ffffff";
    for(const n of [22,62,233,368,380,454]) c.fillRect(n,50,n===368?8:28,86);
  });
  sky.mapping=T.EquirectangularReflectionMapping;
  scene.environment=sky;
  scene.environmentIntensity=.68;
  scene.add(new T.HemisphereLight(0xfffaff,0xffead8,.97));
  const key=new T.DirectionalLight(0xfff6eb,1.84);
  key.position.set(-4,6,6); key.castShadow=true;
  key.shadow.intensity=.48;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.023; key.shadow.bias=-.0003;key.shadow.radius=3;
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:19});
  key.shadow.camera.updateProjectionMatrix();scene.add(key);
  const rim=new T.DirectionalLight(0xe4efff,2.0);
  rim.position.set(3,4,-4);scene.add(rim);
  return key;
}
