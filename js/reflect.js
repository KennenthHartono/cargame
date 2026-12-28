// Peta pantulan kecil di sekitar mobil pemain. Tiap frame hanya beberapa sisi kubus yang digambar ulang supaya ringan.
import {THREE,R,scene,T} from './core.js';
import {sea} from './world.js';
import {REF} from './cars.js';
const rt=new THREE.WebGLCubeRenderTarget(192,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cc=new THREE.CubeCamera(.6,2600,rt);scene.add(cc);REF.tCube.value=rt.texture;
let f=0,full=true;export const resetReflect=()=>{full=true};
export function updReflect(P,hide,n){if(!n||T[2]<.01||T[4]<.01){REF.uCube.value=0;return}REF.uCube.value=1;const was=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);
 cc.position.set(P.x,P.y+.75,P.z);cc.updateMatrixWorld();if(cc.coordinateSystem!==R.coordinateSystem){cc.coordinateSystem=R.coordinateSystem;cc.updateCoordinateSystem()}const cams=cc.children,au=R.shadowMap.autoUpdate,k=full?6:n;R.shadowMap.autoUpdate=false;const old=R.getRenderTarget();REF.tCube.value=null;
 for(let i=0;i<k;i++){const s=(f+i)%6;rt.texture.generateMipmaps=i===k-1;R.setRenderTarget(rt,s);R.clear();R.render(scene,cams[s])}rt.texture.generateMipmaps=true;f=(f+k)%6;full=false;
 REF.tCube.value=rt.texture;R.setRenderTarget(old);R.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=was[i])}
