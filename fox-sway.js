(() => {
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = () => motionQuery.matches;
const onMotion = (fn) => { motionQuery.addEventListener('change', fn); return () => motionQuery.removeEventListener('change', fn); };
/** Small 2D mesh displacement. A protected centre keeps face/body stationary. */
function mountFoxSway(host) {
    let near = false, started = false;
    host.dataset.foxSway = 'static';
    const start = () => { if (!near || started || reducedMotion())
        return; started = true; observer.disconnect(); off(); initializeFoxSway(host); };
    const observer = new IntersectionObserver(entries => { near = entries[0].isIntersecting; start(); }, { rootMargin: '200px' });
    const off = onMotion(start);
    observer.observe(host);
    window.addEventListener('pagehide', (event) => { if (!event.persisted) {
        observer.disconnect();
        off();
    } }, { once: true });
}
function initializeFoxSway(host) {
    const source = host.querySelector('img');
    const canvas = document.createElement('canvas');
    canvas.className = 'fox-sway';
    canvas.setAttribute('aria-hidden', 'true');
    let gl = null;
    try {
        gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    }
    catch { }
    if (!gl)
        return;
    const vertex = `attribute vec2 point; varying vec2 uv; uniform float time;
 void main(){uv=point;vec2 p=point;float side=abs(p.x-.5);
 float protect=smoothstep(.075,.17,side)+ (1.-smoothstep(.30,.39,p.y));
 float root=(1.-smoothstep(.40,.88,p.y));float weight=clamp(protect,0.,1.)*root;
 float phase=p.x*16.+p.y*5.;
 p.x+=sin(time*.65+phase)*.018*weight;
 p.y+=sin(time*.51+phase+1.4)*.012*weight;
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`;
    const fragment = `precision mediump float;varying vec2 uv;uniform sampler2D art;
 void main(){vec4 c=texture2D(art,uv);vec2 d=(uv-vec2(.5,.51))/vec2(.67,.66);float fade=1.;gl_FragColor=vec4(c.rgb,c.a*fade);}`;
    function shader(type, code) { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
    } return s; }
    const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs)
        return;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        return;
    gl.useProgram(program);
    const vertices = [];
    const cols = 24, rows = 16;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
            const a = x / cols, b = y / rows, c = (x + 1) / cols, d = (y + 1) / rows;
            vertices.push(a, b, c, b, a, d, c, b, c, d, a, d);
        }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const clock = gl.getUniformLocation(program, 'time');
    let ready = false, visible = false, raf = 0, previous = 0, time = 0, disposed = false, lost = false, scrolling = false, scrollTimer;
    host.append(canvas);
    function resize() { const r = host.getBoundingClientRect(), scale = 1; canvas.width = Math.max(1, Math.round(r.width * scale)); canvas.height = Math.max(1, Math.round(r.height * scale)); gl.viewport(0, 0, canvas.width, canvas.height); }
    function draw(now) { raf = 0; if (!ready || !visible || document.hidden || reducedMotion() || disposed || lost || scrolling)
        return; if (!previous || now - previous >= 40) {
        time += previous ? Math.min((now - previous) / 1000, .1) : 0;
        previous = now;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(clock, time);
        gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 2);
    } raf = requestAnimationFrame(draw); }
    function sync() { cancelAnimationFrame(raf); raf = 0; previous = 0; const enabled = ready && !reducedMotion() && !lost; host.classList.toggle('fox-sway-ready', enabled); host.dataset.foxSway = enabled ? 'enabled' : 'static'; if (enabled && visible && !document.hidden && !disposed && !scrolling)
        raf = requestAnimationFrame(draw); }
    function upload() { if (disposed || !source.naturalWidth || lost)
        return; try {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        ready = true;
        resize();
        sync();
    }
    catch {
        ready = false;
        sync();
    } }
    source.addEventListener('load', upload);
    if (source.complete)
        upload();
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
    observer.observe(host);
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const off = onMotion(sync);
    document.addEventListener('visibilitychange', sync);
    const scroll = () => {scrolling=true;cancelAnimationFrame(raf);raf=0;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;sync();},180);};
    window.addEventListener('scroll',scroll,{passive:true});
    const contextLost = (e) => { e.preventDefault(); lost = true; sync(); };
    canvas.addEventListener('webglcontextlost', contextLost);
    const destroy = (e) => { if (e.persisted)
        return; disposed = true; clearTimeout(scrollTimer); window.removeEventListener('scroll',scroll); cancelAnimationFrame(raf); observer.disconnect(); sizes.disconnect(); off(); source.removeEventListener('load', upload); document.removeEventListener('visibilitychange', sync); window.removeEventListener('pagehide', destroy); gl.deleteBuffer(buffer); gl.deleteTexture(texture); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
    window.addEventListener('pagehide', destroy);
}
const fox = document.querySelector('.fox-art');
if (fox)
    mountFoxSway(fox);

})();
