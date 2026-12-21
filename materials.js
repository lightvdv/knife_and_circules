import * as T from "three";
const sources = typeof MAPS === "undefined" ? {} : MAPS;
export function photo(name, linear = false) {
  const tex = new T.TextureLoader().load(
    sources[name] || "textures/" + name + ".webp",
  );
  if (!linear) tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}
export const feet = { value: new T.Vector3() },
  wetness = { value: 1 },
  clock = { value: 0 },
  daylight = { value: 0 };
const road = photo("muddy_tracks_Diffuse"),
  normal = photo("muddy_tracks_nor_gl", true),
  height = photo("muddy_tracks_Displacement", true);
const gravel = photo("brown_mud_rocks_01_Diffuse"),
  leaf = photo("forest_floor_Diffuse");
export const skyImage = photo("sky", true);
export const bark = new T.MeshStandardMaterial({
  map: photo("knotted_pine_bark_Diffuse"),
  roughness: 0.76,
  color: 0xb3b9c0,
});
bark.map.repeat.set(1, 4);
export const boulder = new T.MeshStandardMaterial({
  map: gravel,
  bumpMap: gravel,
  bumpScale: 0.23,
  color: 0x8799a3,
  roughness: 0.65,
});
export const paving = new T.MeshStandardMaterial({
  map: road,
  normalMap: normal,
  roughness: 0.68,
});
paving.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, {
    feet,
    wetness,
    clock,
    daylight,
    pebbles: { value: gravel },
    leaves: { value: leaf },
    elevation: { value: height },
  });
  s.vertexShader =
    "varying vec3 wPos;\n" +
    s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nwPos=position;",
    );
  s.fragmentShader =
    `varying vec3 wPos;
 uniform vec3 feet;uniform sampler2D pebbles,leaves,elevation;uniform float clock,wetness,daylight;
 ` +
    s.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
 vec2 q=wPos.xz;
 vec2 uv=q*vec2(.31,-.24);
 float h=texture2D(elevation,uv).r;
 float broad=texture2D(elevation,q*.097).r;
 float side=abs(q.x-1.6*sin(q.y*.14));
 float mask=1.-smoothstep(1.4,3.35,side+(broad-.5)*2.5);
 if(abs(q.y-10.)<2.4||q.y< -42.&&abs(q.x)<35.)mask=1.;
 float rut=abs(side-1.);
 float pool=(1.-smoothstep(.281,.413,h*.6+broad*.4+.115*min(1.,rut)))*wetness*mask;
 vec3 dirt=texture2D(map,uv).rgb,stones=texture2D(pebbles,q*.49).rgb;
 vec3 litter=texture2D(leaves,q*.38).rgb;
 diffuseColor.rgb=mix(litter*vec3(.24,.31,.24),mix(dirt*1.75,stones,.36),mask);
 diffuseColor.rgb*=mix(.66,1.13,broad)*(1.-.5*pool);
 `,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `
 float roughnessFactor=mix(.85-.32*wetness*mask,.16,pool);
 `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
 vec3 relief=texture2D(normalMap,uv).xyz*2.-1.;
 normal=normalize(mix(normal,viewMatrix[1].xyz,pool*.62)+mat3(viewMatrix)*vec3(relief.x,.0,-relief.y)*mix(.57,.069,pool));
 `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
 vec3 worldN=inverseTransformDirection(normal,viewMatrix);
 vec3 refl=reflect(normalize(wPos-cameraPosition),worldN);
 float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=vec3(.21,.345,.44)*(.32+daylight)*fres*(pool+.05*wetness*mask)*smoothstep(-.12,.13,refl.y);
 float contact=length((feet.xy-q)*vec2(.94,1.35));
 outgoingLight*=1.-.81*exp(-contact*contact*6.)*(1.-min(feet.z,1.));
 #include <opaque_fragment>`,
      );
};
export const riverMat = new T.MeshStandardMaterial({
  color: "#274357",
  roughness: 0.19,
  metalness: 0.17,
});
riverMat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, { ripples: { value: normal }, clock, daylight });
  s.fragmentShader =
    "uniform sampler2D ripples;uniform float clock,daylight;\n" +
    s.fragmentShader
      .replace(
        "#include <normal_fragment_maps>",
        `
 vec2 uv=vec2(dot(vViewPosition,viewMatrix[0].xyz),dot(vViewPosition,viewMatrix[2].xyz));
 vec2 n=texture2D(ripples,uv*vec2(.06,.33)+vec2(clock*.061,0.)).xy-.5;
 normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.,n.y)*.42);
 `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
 outgoingLight+=vec3(.15,.28,.4)*(.5+daylight)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 #include <opaque_fragment>`,
      );
};
function cladding(name, x, y, color) {
  const map = photo(name);
  map.repeat.set(x, y);
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.15,
    color,
    roughness: 0.84,
  });
}
export const timber = cladding("dark_wooden_planks", 1, 1, 0xe6cfbb),
  plaster = cladding("plastered_stone_wall", 2, 1, 0xffefd1),
  tiles = cladding("grey_roof_tiles", 6, 3, 0x667488),
  straw = cladding("reed_roof_03", 5, 1, 0xb1886c);
