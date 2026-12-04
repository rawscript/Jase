import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS, typeColor } from "@/lib/world-data";
import { CONSTELLATIONS, raDecToVector3 } from "@/lib/constellations";
import ProjectPanel from "@/components/project-panel";

type Project = (typeof PROJECTS)[number];

const GLOBE_RADIUS = 4;

const DOT_VERTEX_SHADER = `
  uniform sampler2D u_map_tex;
  uniform float u_dot_size;
  varying vec2 vUv;
  varying float vOpacity;

  void main() {
    vUv = uv;
    // Ocean pixels in dot-map.png are strongly blue with negligible red.
    // Comparing blue vs green in linear space preserves dark green forests
    // (Amazon, Congo, boreal, SE Asia) that a simple red threshold drops.
    vec3 mapSample = texture2D(u_map_tex, uv).rgb;
    float isOcean = step(mapSample.g * 1.15, mapSample.b) * step(mapSample.r, 0.035);
    float land = 1.0 - isOcean;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vOpacity = clamp(1.42 - length(viewPosition.xyz) * 0.062, 0.45, 1.0);
    float perspectiveScale = clamp(6.5 / max(1.0, -viewPosition.z), 0.55, 2.0);
    gl_PointSize = land * u_dot_size * perspectiveScale;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const DOT_FRAGMENT_SHADER = `
  uniform sampler2D u_map_tex;
  uniform sampler2D u_night_tex;
  uniform float u_is_day;
  varying vec2 vUv;
  varying float vOpacity;

  void main() {
    float circle = 1.0 - smoothstep(0.42, 0.5, length(gl_PointCoord - vec2(0.5)));
    if (circle < 0.04) discard;

    vec3 mapColor = texture2D(u_map_tex, vUv).rgb;
    vec3 dayColor = mapColor;

    // Sample a 5-tap cross in NASA Black Marble / VIIRS so fine city
    // corridors and coastlines are not skipped between sphere vertices.
    vec2 texel = vec2(1.0 / 2048.0, 1.0 / 1024.0) * 1.35;
    vec3 nCenter = texture2D(u_night_tex, vUv).rgb;
    vec3 nLeft   = texture2D(u_night_tex, vUv - vec2(texel.x, 0.0)).rgb;
    vec3 nRight  = texture2D(u_night_tex, vUv + vec2(texel.x, 0.0)).rgb;
    vec3 nUp     = texture2D(u_night_tex, vUv + vec2(0.0, texel.y)).rgb;
    vec3 nDown   = texture2D(u_night_tex, vUv - vec2(0.0, texel.y)).rgb;
    vec3 nPeak   = max(max(nCenter, max(nLeft, nRight)), max(nUp, nDown));
    vec3 nightSample = mix(nCenter, nPeak, 0.65);

    // Subtle twilight-indigo landmass base so unlit regions stay connected
    // and legible on dark mode, plus boosted warm golden VIIRS city lights.
    vec3 nightLandBase = vec3(0.025, 0.042, 0.085) + dayColor * vec3(0.055, 0.075, 0.115);
    float lightLuma = dot(nightSample, vec3(0.299, 0.587, 0.114));
    float lightBoost = pow(clamp(lightLuma * 3.4, 0.0, 1.0), 0.68);
    vec3 cityGlow = nightSample * 3.8 + vec3(1.0, 0.78, 0.42) * lightBoost * 1.1;
    vec3 nightColor = max(nightLandBase, nightSample * 2.0) + cityGlow;

    vec3 color = mix(nightColor, dayColor, u_is_day);
    gl_FragColor = vec4(color, circle * vOpacity * 0.96);
  }
`;

function projectPosition({ lat, lng }: Pick<Project, "lat" | "lng">, radius = GLOBE_RADIUS) {
  const latitude = THREE.MathUtils.degToRad(lat);
  const longitude = THREE.MathUtils.degToRad(lng);
  // Match Three.js SphereGeometry UV mapping: u = (lng + 180) / 360 -> phi = lng + PI
  return new THREE.Vector3(
    radius * Math.cos(latitude) * Math.cos(longitude),
    radius * Math.sin(latitude),
    -radius * Math.cos(latitude) * Math.sin(longitude),
  );
}

function DotGlobe({ isDay }: { isDay: boolean }) {
  // This is the map texture supplied with the reference globe. Its color
  // channels drive the ocean-vs-land mask so all continents stay complete.
  const map = useTexture("/planet/dot-map.png");
  const nightMap = useTexture("/planet/viirs-night-lights.jpg");
  const geometry = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, 540, 270), []);
  const material = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.anisotropy = 4;
    return new THREE.ShaderMaterial({
      vertexShader: DOT_VERTEX_SHADER,
      fragmentShader: DOT_FRAGMENT_SHADER,
      uniforms: {
        u_map_tex: { value: map },
        u_night_tex: { value: nightMap },
        u_dot_size: { value: 10 },
        u_is_day: { value: isDay ? 1 : 0 },
      },
      transparent: true,
      depthWrite: false,
    });
  }, [map, nightMap]);

  useFrame(({ gl }) => {
    const renderHeight = gl.getDrawingBufferSize(new THREE.Vector2()).y;
    material.uniforms.u_dot_size.value = Math.min(24, Math.max(5, renderHeight * 0.0125));
    material.uniforms.u_is_day.value = isDay ? 1 : 0;
  });

  return <points geometry={geometry} material={material} renderOrder={1} />;
}

const FLAG_LAYOUT: Record<string, { stem: number; side: "left" | "right" }> = {
  msitubora: { stem: 0.34, side: "right" },
  Veni: { stem: 0.56, side: "right" },
  "kilimo-bunifu": { stem: 0.40, side: "left" },
  cloudinfra: { stem: 0.36, side: "left" },
  "konsalta-hub": { stem: 0.48, side: "right" },
  aurora: { stem: 0.38, side: "left" },
  geospatial: { stem: 0.48, side: "right" },
  mailforge: { stem: 0.38, side: "right" },
};

function ProjectFlag({
  project,
  index,
  active,
  isDay,
  occluderRef,
  onHover,
  onSelect,
}: {
  project: Project;
  index: number;
  active: boolean;
  isDay: boolean;
  occluderRef: React.RefObject<THREE.Mesh>;
  onHover: (project: Project | null) => void;
  onSelect: (project: Project) => void;
}) {
  const position = useMemo(() => projectPosition(project, GLOBE_RADIUS), [project]);
  const rotation = useMemo(() => {
    const normal = position.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [position]);
  const color = typeColor(project.type);
  const layout = FLAG_LAYOUT[project.id] ?? {
    stem: index % 2 === 0 ? 0.36 : 0.48,
    side: index % 2 === 0 ? "right" : "left",
  };
  const stemHeight = layout.stem;
  const isLeft = layout.side === "left";
  const ringRef = useRef<THREE.Mesh>(null!);
  const headRef = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }, delta) => {
    const t = (clock.getElapsedTime() * (active ? 1.6 : 0.85) + index * 0.7) % 1;
    if (ringRef.current) {
      const s = 1 + t * (active ? 1.8 : 1.25);
      ringRef.current.scale.set(s, s, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * (active ? 0.75 : 0.45);
    }
    if (headRef.current) {
      const targetScale = active ? 1.35 : 1;
      const nextScale = THREE.MathUtils.lerp(headRef.current.scale.x, targetScale, Math.min(1, delta * 10));
      headRef.current.scale.setScalar(nextScale);
    }
  });

  return (
    <group position={position} quaternion={rotation} renderOrder={2}>
      <group
        onClick={(event) => {
          event.stopPropagation();
          onSelect(project);
        }}
        onPointerEnter={(event) => {
          event.stopPropagation();
          onHover(project);
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={() => {
          onHover(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Surface anchor ring */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.024, 0.048, 20]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        {/* Pulsing beacon ring */}
        <mesh ref={ringRef} position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.036, 0.054, 24]} />
          <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* Pin stem anchored to globe surface */}
        <mesh position={[0, stemHeight / 2, 0]}>
          <cylinderGeometry args={[0.011, 0.011, stemHeight, 10]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* Pin head right at the top of the stem */}
        <mesh ref={headRef} position={[0, stemHeight, 0]}>
          <sphereGeometry args={[0.052, 16, 16]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* Invisible hit target */}
        <mesh position={[0, stemHeight * 0.65, 0]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
        {/* Flag pointer attached directly to the pin head */}
        <Html position={[0, stemHeight, 0]} distanceFactor={7.5} zIndexRange={[10, 1]} occlude={[occluderRef]}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexDirection: isLeft ? "row-reverse" : "row",
              transform: isLeft ? "translate(-100%, -50%)" : "translate(0%, -50%)",
              pointerEvents: "auto",
            }}
          >
            {/* Connector tick from pin head to flag */}
            <span
              style={{
                width: 10,
                height: 1.5,
                background: color,
                flexShrink: 0,
              }}
            />
            <button
              type="button"
              className="micro-btn"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(project);
              }}
              onMouseEnter={() => onHover(project)}
              onMouseLeave={() => onHover(null)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${color}`,
                borderLeft: isLeft ? `1px solid ${color}` : `3px solid ${color}`,
                borderRight: isLeft ? `3px solid ${color}` : `1px solid ${color}`,
                borderRadius: 4,
                background: active
                  ? color
                  : isDay
                    ? "rgba(255, 255, 255, 0.94)"
                    : "rgba(8, 15, 27, 0.92)",
                color: active ? "#FFFFFF" : isDay ? "#0F172A" : "#F8FAFC",
                cursor: "pointer",
                padding: "4px 8px",
                whiteSpace: "nowrap",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.06em",
                boxShadow: active
                  ? `0 0 18px ${color}66, 0 4px 14px rgba(0, 0, 0, 0.35)`
                  : isDay
                    ? "0 4px 12px rgba(15, 23, 42, 0.14)"
                    : "0 4px 14px rgba(0, 0, 0, 0.48)",
                backdropFilter: "blur(6px)",
              }}
            >
              <span
                className={active ? "micro-dot-pulse" : undefined}
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: active ? "#FFFFFF" : color,
                  flexShrink: 0,
                }}
              />
              {project.name}
            </button>
          </div>
        </Html>
      </group>
    </group>
  );
}

function GlobeScene({
  isDay,
  projects,
  activeProject,
  onSelectProject,
  hoveredProject,
  onHoverProject,
  flyTargetRef,
  controlsRef,
}: {
  isDay: boolean;
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (project: Project | null) => void;
  hoveredProject: Project | null;
  onHoverProject: (project: Project | null) => void;
  flyTargetRef: React.MutableRefObject<Project | null>;
  controlsRef: React.RefObject<any>;
}) {
  const globeRef = useRef<THREE.Group>(null!);
  const occluderRef = useRef<THREE.Mesh>(null!);
  const spinSpeedRef = useRef(0.09);

  useEffect(() => {
    if (activeProject) {
      flyTargetRef.current = activeProject;
    } else {
      flyTargetRef.current = null;
    }
  }, [activeProject, flyTargetRef]);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetSpeed = !activeProject && !hoveredProject ? 0.09 : 0;
    spinSpeedRef.current = THREE.MathUtils.lerp(spinSpeedRef.current, targetSpeed, Math.min(1, dt * 6));
    globeRef.current.rotation.y += dt * spinSpeedRef.current;

    const flyTarget = flyTargetRef.current;
    if (flyTarget && globeRef.current) {
      const localDir = projectPosition(flyTarget, 1);
      const worldDir = localDir.clone().applyQuaternion(globeRef.current.quaternion).normalize();
      const targetAzimuth = Math.atan2(worldDir.x, worldDir.z);
      const curAzimuth = Math.atan2(camera.position.x, camera.position.z);

      let diff = targetAzimuth - curAzimuth;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (Math.abs(diff) < 0.01) {
        flyTargetRef.current = null;
      } else {
        const nextAzimuth = curAzimuth + diff * Math.min(1, dt * 5);
        const r = camera.position.length();
        const polar = Math.PI * 0.4;
        camera.position.set(
          r * Math.sin(polar) * Math.sin(nextAzimuth),
          r * Math.cos(polar),
          r * Math.sin(polar) * Math.cos(nextAzimuth),
        );
        controlsRef.current?.update();
      }
    }
  });

  return (
    <group ref={globeRef} rotation={[THREE.MathUtils.degToRad(-8), THREE.MathUtils.degToRad(-18), THREE.MathUtils.degToRad(-23.5)]}>
      {/* This invisible shell writes depth first and acts as the sole raycast
          occluder for Html labels, avoiding CPU raycasts against DotGlobe points. */}
      <mesh ref={occluderRef} renderOrder={0}>
        <sphereGeometry args={[GLOBE_RADIUS - 0.025, 32, 16]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
      <DotGlobe isDay={isDay} />
      {projects.map((project, index) => (
        <ProjectFlag
          key={project.id}
          project={project}
          index={index}
          active={activeProject?.id === project.id}
          isDay={isDay}
          occluderRef={occluderRef}
          onHover={onHoverProject}
          onSelect={(selected) => onSelectProject(activeProject?.id === selected.id ? null : selected)}
        />
      ))}
    </group>
  );
}

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float u_time;
  uniform float u_pixel_ratio;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vTwinkle = 0.78 + 0.22 * sin(u_time * 1.4 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * u_pixel_ratio * (38.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = 1.0 - smoothstep(0.0, 0.24, dist);
    float halo = (1.0 - smoothstep(0.0, 0.5, dist)) * 0.45;
    float alpha = (core + halo) * vTwinkle;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.5), clamp(alpha, 0.0, 1.0));
  }
`;

function StarConstellations() {
  const skyRef = useRef<THREE.Group>(null!);

  const { starGeometry, starMaterial, lineGeometry } = useMemo(() => {
    const CELESTIAL_RADIUS = 38;
    const BG_STAR_COUNT = 850;

    // Deterministic seeded PRNG so background stars stay stable across renders.
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const positions: number[] = [];
    const colors: number[] = [];
    const sizes: number[] = [];
    const phases: number[] = [];

    // 1. Named J2000 constellation stars (sized by apparent magnitude)
    const linePositions: number[] = [];
    const tmpColor = new THREE.Color();

    for (const constellation of CONSTELLATIONS) {
      const starPosMap = new Map<string, [number, number, number]>();
      for (const star of constellation.stars) {
        const pos = raDecToVector3(star.ra, star.dec, CELESTIAL_RADIUS);
        starPosMap.set(star.id, pos);
        positions.push(pos[0], pos[1], pos[2]);

        tmpColor.set(star.color ?? "#F8FAFC");
        colors.push(tmpColor.r, tmpColor.g, tmpColor.b);

        // Brighter (lower mag) stars render larger on the celestial sphere.
        const size = THREE.MathUtils.clamp(5.2 - star.mag * 0.68, 1.8, 6.4);
        sizes.push(size);
        phases.push(rand() * Math.PI * 2);
      }

      for (const [fromId, toId] of constellation.lines) {
        const a = starPosMap.get(fromId);
        const b = starPosMap.get(toId);
        if (a && b) {
          linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        }
      }
    }

    // 2. Subtle background starfield distributed uniformly on the celestial sphere
    const bgPalette = ["#E2E8F0", "#CBD5E1", "#BAE6FD", "#FEF3C7", "#F8FAFC"];
    for (let i = 0; i < BG_STAR_COUNT; i++) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = CELESTIAL_RADIUS + 2;
      const s = Math.sqrt(1 - u * u);
      positions.push(r * s * Math.cos(theta), r * u, r * s * Math.sin(theta));

      tmpColor.set(bgPalette[Math.floor(rand() * bgPalette.length)]);
      const dim = 0.45 + rand() * 0.45;
      colors.push(tmpColor.r * dim, tmpColor.g * dim, tmpColor.b * dim);
      sizes.push(0.9 + rand() * 1.6);
      phases.push(rand() * Math.PI * 2);
    }

    const sGeom = new THREE.BufferGeometry();
    sGeom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    sGeom.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    sGeom.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
    sGeom.setAttribute("aPhase", new THREE.Float32BufferAttribute(phases, 1));

    const sMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      uniforms: {
        u_time: { value: 0 },
        u_pixel_ratio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const lGeom = new THREE.BufferGeometry();
    lGeom.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));

    return { starGeometry: sGeom, starMaterial: sMat, lineGeometry: lGeom };
  }, []);

  useFrame(({ clock, gl }) => {
    starMaterial.uniforms.u_time.value = clock.getElapsedTime();
    starMaterial.uniforms.u_pixel_ratio.value = gl.getPixelRatio();
  });

  return (
    <group ref={skyRef} rotation={[THREE.MathUtils.degToRad(23.4), 0, 0]}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#93C5FD" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
      <points geometry={starGeometry} material={starMaterial} />
    </group>
  );
}

function ResponsiveCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(size.height, 1);
    const nextFov = aspect < 1 ? Math.min(62, 36 / Math.max(aspect, 0.58)) : 36;
    if (Math.abs(camera.fov - nextFov) > 0.1) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  return null;
}

function GlobeFallback() {
  return (
    <Html center>
      <span style={{ color: "#94A3B8", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.14em" }}>
        LOADING GLOBE…
      </span>
    </Html>
  );
}

function ZoomControls({
  isDay,
  isMobile,
  onZoomIn,
  onZoomOut,
  onCenter,
}: {
  isDay: boolean;
  isMobile: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenter: () => void;
}) {
  const buttonStyle = {
    width: 36,
    height: 36,
    display: "grid",
    placeItems: "center",
    border: `1px solid ${isDay ? "#CBD5E1" : "#334155"}`,
    borderRadius: 4,
    background: isDay ? "rgba(255,255,255,.92)" : "rgba(15,23,42,.92)",
    color: isDay ? "#0F172A" : "#F8FAFC",
    boxShadow: "0 2px 10px rgba(0,0,0,.18)",
    cursor: "pointer",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 18,
  } as const;

  return (
    <div className="micro-fade-up" style={{ position: "absolute", right: isMobile ? 16 : 32, bottom: isMobile ? 22 : 32, zIndex: 30, display: "flex", flexDirection: "column", gap: 6, animationDelay: "120ms" }}>
      <button type="button" className="micro-btn" aria-label="Zoom in" title="Zoom in" onClick={onZoomIn} style={buttonStyle}>+</button>
      <button type="button" className="micro-btn" aria-label="Zoom out" title="Zoom out" onClick={onZoomOut} style={buttonStyle}>−</button>
      <button type="button" className="micro-btn" aria-label="Center globe" title="Center globe" onClick={onCenter} style={{ ...buttonStyle, fontSize: 17 }}>⌖</button>
    </div>
  );
}

interface PlanetGlobeProps {
  activeProject: Project | null;
  onSelectProject: (project: Project | null) => void;
  selectedCategory?: string | null;
  isContactOpen?: boolean;
  isDay: boolean;
}

export default function PlanetGlobe({
  activeProject,
  onSelectProject,
  selectedCategory = null,
  isContactOpen = false,
  isDay,
}: PlanetGlobeProps) {
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);
  const controlsRef = useRef<any>(null);
  const flyTargetRef = useRef<Project | null>(null);

  const visibleProjects = selectedCategory
    ? PROJECTS.filter((p) => p.type === selectedCategory)
    : PROJECTS;

  const tourList = visibleProjects.some((p) => p.id === activeProject?.id)
    ? visibleProjects
    : PROJECTS;
  const activeIndex = activeProject
    ? tourList.findIndex((p) => p.id === activeProject.id)
    : -1;

  const handlePrevProject = () => {
    if (tourList.length === 0) return;
    const prevIdx = (activeIndex - 1 + tourList.length) % tourList.length;
    onSelectProject(tourList[prevIdx]);
  };

  const handleNextProject = () => {
    if (tourList.length === 0) return;
    const nextIdx = (activeIndex + 1) % tourList.length;
    onSelectProject(tourList[nextIdx]);
  };

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const zoomGlobe = (amount: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const distance = controls.object.position.distanceTo(controls.target);
    const nextDistance = THREE.MathUtils.clamp(distance * amount, 7.4, 16);
    controls.object.position
      .sub(controls.target)
      .setLength(nextDistance)
      .add(controls.target);
    controls.update();
  };

  const centerGlobe = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.set(0, 0, 0);
    controls.object.position.set(0, 0, 10.5);
    controls.update();
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Canvas
        style={{ width: "100%", height: "100%", display: "block" }}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 10.5], fov: 36, near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        onPointerMissed={() => onSelectProject(null)}
      >
        <ResponsiveCamera />
        <Suspense fallback={<GlobeFallback />}>
          {!isDay && <StarConstellations />}
          <GlobeScene
            isDay={isDay}
            projects={visibleProjects}
            activeProject={activeProject}
            onSelectProject={onSelectProject}
            hoveredProject={hoveredProject}
            onHoverProject={setHoveredProject}
            flyTargetRef={flyTargetRef}
            controlsRef={controlsRef}
          />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableZoom
          minDistance={7.4}
          maxDistance={16}
          rotateSpeed={isMobile ? 0.5 : 0.7}
          zoomSpeed={0.65}
          enableDamping
          dampingFactor={0.08}
          enabled={!isContactOpen}
          minPolarAngle={Math.PI * 0.4}
          maxPolarAngle={Math.PI * 0.4}
          onStart={() => {
            flyTargetRef.current = null;
          }}
        />
      </Canvas>

      {!isContactOpen && !isMobile && (
        <ZoomControls
          isDay={isDay}
          isMobile={isMobile}
          onZoomIn={() => zoomGlobe(1 / 1.3)}
          onZoomOut={() => zoomGlobe(1.3)}
          onCenter={centerGlobe}
        />
      )}

      {hoveredProject && !activeProject && (
        <div
          className="micro-pop-in"
          style={{
            position: "absolute", top: isMobile ? 88 : 28, left: "50%", transform: "translateX(-50%)",
            zIndex: 20, pointerEvents: "none", textAlign: "center", color: isDay ? "#0F172A" : "#F8FAFC",
            fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.08em",
            background: isDay ? "rgba(255,255,255,.86)" : "rgba(15,23,42,.84)",
            border: `1px solid ${typeColor(hoveredProject.type)}`, borderRadius: 4, padding: "8px 12px", backdropFilter: "blur(8px)",
          }}
        >
          {hoveredProject.name} · CLICK FLAG FOR DETAILS
        </div>
      )}

      {!activeProject && !isContactOpen && (
        <div
          style={{
            position: "absolute", bottom: isMobile ? 22 : 38, left: "50%", transform: "translateX(-50%)", zIndex: 20,
            pointerEvents: "none", whiteSpace: "nowrap", textAlign: "center", fontFamily: "'IBM Plex Mono', monospace",
            fontSize: isMobile ? 9 : 11, letterSpacing: "0.12em", color: isDay ? "#64748B" : "#94A3B8",
          }}
        >
          DRAG TO SPIN · SCROLL OR PINCH TO ZOOM · CLICK A PROJECT CARD
        </div>
      )}

      {activeProject && !isContactOpen && !isMobile && (
        <div
          className="micro-pop-in"
          style={{
            position: "absolute", bottom: 38, left: "50%", transform: "translateX(-50%)", zIndex: 20,
            pointerEvents: "none", whiteSpace: "nowrap", textAlign: "center", fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 10, letterSpacing: "0.14em", color: isDay ? "#475569" : "#CBD5E1",
            background: isDay ? "rgba(255,255,255,0.78)" : "rgba(15,23,42,0.78)",
            backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
            border: `1px solid ${isDay ? "#E2E8F0" : "#334155"}`, padding: "6px 14px",
          }}
        >
          {Math.abs(activeProject.lat).toFixed(2)}°{activeProject.lat >= 0 ? "N" : "S"} · {Math.abs(activeProject.lng).toFixed(2)}°{activeProject.lng >= 0 ? "E" : "W"} · {activeProject.region.toUpperCase()}
        </div>
      )}

      {activeProject && (
        <ProjectPanel
          project={activeProject}
          onClose={() => onSelectProject(null)}
          onPrev={handlePrevProject}
          onNext={handleNextProject}
          currentIndex={activeIndex}
          totalCount={tourList.length}
          isDay={isDay}
        />
      )}
    </div>
  );
}
