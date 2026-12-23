(() => {
  const canvas = document.getElementById('boy');
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
  } catch {
    const image = new Image();
    image.src = '../room.png';
    image.alt = '2Dアバター（3D表示は利用できません）';
    image.style.cssText = 'position:absolute;width:100%;height:100%;object-fit:cover';
    canvas.replaceWith(image);
    return;
  }
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2,2,2,-2,.1,30);
  camera.position.set(0,2.02,10);
  const boy = createBoy(T);
  scene.add(boy.root, new T.HemisphereLight(0xfff7ee,0xffdec8,1.85));
  const key = new T.DirectionalLight(0xfff3da,2.05);
  key.position.set(-4,6,5);
  const rim = new T.DirectionalLight(0xffe7ba,3);
  rim.position.set(2,3,-4);
  scene.add(key,rim);
  const animate = document.documentElement.classList.contains('animated');
  let visible=false, frame=0, last=-Infinity, turn=0, startX, initial;
  function draw(now) {
    const t = animate ? now/1000 : 0;
    const wave = Math.max(0,Math.min(1,(t%20-2)*3,(4.6-t%20)*3));
    boy.root.rotation.y = turn-.12+.14*Math.sin(t*1.35);
    boy.spine.position.y = .08+.024*Math.sin(t*2.6);
    boy.head.rotation.z = .045*Math.sin(t*1.6)+wave*.09;
    boy.head.rotation.y = .1*Math.sin(t*1.9);
    boy.arm.rotation.z = .32 + wave*1.12;
    boy.elbow.rotation.z = wave*(1.22+.35*Math.sin(t*12));
    boy.elbow.rotation.x = -.39-wave*.73;
    for (const eye of boy.eyes) eye.scale.y=Math.min(1,.05+Math.abs(t%4-1.55)*11);
    renderer.render(scene,camera);
  }
  function tick(now) {
    if (now-last >= 1000/24-1) {
      draw(now);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,540/h));
    renderer.setSize(w,h,false);
    const halfHeight = Math.max(2.45,1.28*h/w);
    camera.position.y = halfHeight*.825;
    camera.right = halfHeight*w/h;
    camera.left = -camera.right;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    draw(performance.now());
    if (animate) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  canvas.onpointerdown = e => {
    startX=e.clientX;
    initial=turn;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    turn=Math.max(-.85,Math.min(.85,initial+(e.clientX-startX)*.012));
    if (!animate) draw(0);
  };
})();
