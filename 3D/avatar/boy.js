/** Joint-local coordinates in a standing pose, Y up, facing +Z. */
function createBoy(T) {
  const sphere = new T.SphereGeometry(1, 20, 14);
  const materials = new Map();
  function oval(parent, color, x,y,z, w,h,d, tilt=0) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color, roughness: .75}));
    const mesh = new T.Mesh(sphere, materials.get(color));
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    mesh.rotation.z = tilt;
    parent.add(mesh);
    return mesh;
  }
  function joint(parent, name, x,y,z) {
    const bone = new T.Bone();
    bone.name = 'mixamorig' + name;
    bone.position.set(x,y,z);
    parent.add(bone);
    return bone;
  }
  const root = new T.Group();
  const hips = joint(root,'Hips',0,1.08,0);
  const spine = joint(hips,'Spine',0,.08,0);
  const chest = joint(spine,'Spine1',0,.51,0);
  const neck = joint(chest,'Neck',0,.37,0);
  const head = joint(neck,'Head',0,.83,0);
  const skin=0xffc291, gold=0xffb31e, hair=0x452539, ink=0x2a1929, blue=0x314368;
  oval(head, hair, 0,.17,-.12, 1.06,1,.94);
  oval(head, skin, 0,-.04,.075, .96,.89,.88);
  const eyes = [];
  for (const s of [-1,1]) {
    oval(head, skin, s*.94,-.25,0, .17,.215,.14);
    oval(head, 0xff8667, s*.97,-.25,.1, .084,.115,.045);
    oval(head, hair, s*.902,.06,.29, .12,.34,.2, -s*.15);
    const eye = new T.Group();
    eye.position.set(.368*s,-.2,.863);
    head.add(eye);
    eyes.push(eye);
    oval(eye, ink, 0,0,0, .107,.166,.066);
    oval(eye, 0x995136, 0,-.086,.045, .066,.052,.022);
    oval(eye, 0xffffff, -.031,.058,.06, .036,.043,.019);
    oval(head, hair, s*.38,.057,.875, .128,.029,.033,s*.12);
    const cheek=oval(head, 0xff8f7e, .56*s,-.377,.71, .118,.059,.026);
    cheek.rotation.y=s*.65;
    cheek.rotation.x=.4;
    const side=s>0?'Left':'Right';
    const leg=joint(hips,side+'UpLeg',s*.244,0,0);
    const knee=joint(leg,side+'Leg',0,-.5,0);
    const foot=joint(knee,side+'Foot',0,-.39,0);
    oval(leg,skin,0,-.425,0,.15,.31,.16);
    oval(leg,blue,0,-.18,0,.247,.33,.293);
    oval(leg,0x506692,0,-.395,0,.225,.075,.27);
    oval(knee,0xfff9e6,0,-.235,0,.157,.195,.165);
    oval(foot,blue,0,.023,.061,.219,.19,.31);
    oval(foot,0xfff7e5,0,-.017,.2,.224,.135,.231);
    oval(foot,0xffefcd,0,-.106,.098,.245,.086,.355);
    oval(foot,gold,0,.114,.22,.137,.038,.071);
    const arm=joint(chest,side+'Arm',s*.435,.084,0);
    const elbow=joint(arm,side+'ForeArm',0,-.39,0);
    const hand=joint(elbow,side+'Hand',0,-.34,0);
    oval(arm,gold,0,-.195,0,.207,.34,.231);
    oval(elbow,gold,0,-.097,0,.22,.255,.236);
    oval(elbow,0xf48c12,0,-.263,0,.175,.095,.193);
    oval(hand,skin,0,-.045,0,.165,.18,.163);
    oval(hand,skin,-s*.12,-.015,.092,.074,.102,.081);
    arm.rotation.z=s*.32;
    elbow.rotation.x=-.39;
    oval(chest,0xff9719,s*.29,.208,0,.41,.184,.48,s*.3);
    oval(chest,0xfff6d9,s*.125,-.056,.441,.026,.195,.029);
    oval(chest,0xfff6d9,s*.125,-.24,.45,.045,.055,.038);
  }
  // Swept locks and a cowlick.
  for (const lock of [
    [-.68,.52,.51,.332,.59,.29,-.67],[-.32,.57,.73,.3,.61,.26,-.59],
    [.07,.612,.754,.28,.53,.236,-.46],[.54,.54,.61,.345,.565,.295,.74],
    [.8,.48,.24,.29,.48,.25,.74],[-.18,1.095,0,.128,.34,.127,.96],
    [.068,1.09,0,.086,.232,.094,-.55]
  ]) oval(head,hair,...lock);
  oval(head,0x652637,0,-.463,.853,.113,.087,.036);
  oval(head,0xff7474,0,-.496,.881,.072,.04,.015);
  oval(hips,blue,0,-.085,0,.46,.21,.31);
  oval(spine,gold,0,.355,0,.587,.503,.457);
  oval(spine,0xf59512,0,.012,0,.555,.107,.421);
  oval(spine,0xffc03b,0,.129,.349,.339,.136,.104);
  return {root,spine,head,eyes,arm:root.getObjectByName('mixamorigLeftArm'),
    elbow:root.getObjectByName('mixamorigLeftForeArm')};
}
