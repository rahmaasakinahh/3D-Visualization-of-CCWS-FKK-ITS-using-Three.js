import * as THREE from 'three';

// kubah langit mengikuti kamera; awan volumetrik semu dari noise berlapis
export function tambahAwan(scene, center) {
  const uniforms={waktu:{value:0},siang:{value:1},warnaLangit:{value:new THREE.Color(0x8fc0ee)}};
  const material=new THREE.ShaderMaterial({uniforms,side:THREE.BackSide,depthWrite:false,depthTest:true,fog:false,toneMapped:false,
    vertexShader:`varying vec3 arah;
      void main(){arah=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`
      varying vec3 arah;
      uniform float waktu,siang;
      uniform vec3 warnaLangit;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float n=0.0,a=.53;mat2 r=mat2(.8,-.6,.6,.8);for(int i=0;i<5;i++){n+=a*noise(p);p=r*p*2.04+vec2(4.7,2.1);a*=.48;}return n;}
      void main(){
        vec3 d=normalize(arah);
        // lapisan awan rendah terlihat dari pandangan jalan maupun orbit
        vec2 p=d.xz/(max(d.y,0.0)+.32)*3.8+vec2(waktu*.018,waktu*.006);
        float n=fbm(p+vec2(3.8,9.1));
        float bentuk=smoothstep(.46,.64,n);
        float horizon=smoothstep(.015,.16,d.y);
        float shade=clamp(.70+.48*(n-fbm(p+vec2(.16,.20))),.53,1.0);
        vec3 putih=mix(vec3(.55,.64,.77),vec3(1.0,.99,.97),shade);
        putih=mix(warnaLangit,putih,.35+.65*siang);
        vec3 c=mix(warnaLangit,putih,bentuk*horizon*siang*.98);
        gl_FragColor=vec4(c,1.0);
        #include <colorspace_fragment>
      }`});
  const langit=new THREE.Mesh(new THREE.SphereGeometry(450,48,24),material);
  langit.name='langit_awan_bergerak';langit.position.copy(center);langit.renderOrder=-100;langit.frustumCulled=false;scene.add(langit);
  return {
    setTime(day,sky){uniforms.siang.value=day;uniforms.warnaLangit.value.copy(sky);},
    update(t,camera){uniforms.waktu.value=t;langit.position.copy(camera.position);}
  };
}
