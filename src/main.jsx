import Squad from "./Squad";
import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./style.css";
gsap.registerPlugin(ScrollTrigger);
const flavors = [
  {
    name: "Strawberry Cloud",
    color: "#ef91a9",
    bg: "#f9e4df",
    ink: "#852c49",
    note: "Real strawberries. A little daydream.",
    price: 6,
  },
  {
    name: "Pistachio Crush",
    color: "#a9bd75",
    bg: "#e6ecd4",
    ink: "#40532d",
    note: "Roasted pistachios. Silky, nutty bliss.",
    price: 7,
  },
  {
    name: "Midnight Cocoa",
    color: "#75432f",
    bg: "#e8d3bf",
    ink: "#512c23",
    note: "Deep cocoa. Deliciously dark.",
    price: 7,
  },
  {
    name: "Vanilla Daydream",
    color: "#fff0c9",
    bg: "#f9edce",
    ink: "#765323",
    note: "Classic vanilla. Anything but ordinary.",
    price: 6,
  },
];
function Scoop({ color }) {
  const g = React.useMemo(() => {
    let geo = new THREE.SphereGeometry(0.84, 96, 64);
    let p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      let n =
        1 +
        0.035 * Math.sin(x * 24 + y * 13) * Math.cos(z * 19 - y * 8) +
        0.018 * Math.sin(z * 49 + x * 31);
      p.setXYZ(i, x * n, y * n, z * n);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  return (
    <group>
      <mesh geometry={g} position={[0, 0.85, 0]}>
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos((i * Math.PI) / 8) * 0.67,
            0.48 + Math.sin(i * 5) * 0.06,
            Math.sin((i * Math.PI) / 8) * 0.67,
          ]}
          scale={[0.25, 0.19, 0.25]}
        >
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}
function Cone({ color }) {
  const ref = useRef();
  useFrame((s, d) => {
    ref.current.rotation.y += d * 0.3;
    ref.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.7) * 0.12 - 0.12;
  });
  return (
    <Float speed={1.5} floatIntensity={0.45} rotationIntensity={0.12}>
      <group ref={ref}>
        <mesh position={[0, -0.65, 0]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.69, 2.05, 96, 24]} />
          <meshStandardMaterial color="#c88b48" roughness={0.85} />
        </mesh>
        {[-1, 1].map((dir) =>
          Array.from({ length: 14 }, (_, i) => {
            let pts = [];
            for (let j = 0; j <= 70; j++) {
              let t = j / 70,
                a = (i * Math.PI) / 7 + dir * t * 5.5,
                r = 0.69 * t + 0.008;
              pts.push(
                new THREE.Vector3(
                  Math.cos(a) * r,
                  -1.675 + 2.05 * t,
                  Math.sin(a) * r,
                ),
              );
            }
            return (
              <mesh key={dir + ":" + i}>
                <tubeGeometry
                  args={[new THREE.CatmullRomCurve3(pts), 70, 0.018, 6, false]}
                />
                <meshStandardMaterial color="#e5ad68" roughness={0.9} />
              </mesh>
            );
          }),
        )}
        <Scoop color={color} />
      </group>
    </Float>
  );
}
function Scene({ color }) {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 42 }} dpr={[1, 1.7]}>
      <ambientLight intensity={1.7} />
      <directionalLight position={[3, 5, 4]} intensity={3} />
      <directionalLight position={[-4, 1, -3]} intensity={1.7} />
      <Cone color={color} />
      <ContactShadows
        position={[0, -1.95, 0]}
        opacity={0.25}
        scale={6}
        blur={3}
      />
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
function App() {
  const [active, setActive] = useState(0),
    [bag, setBag] = useState([]),
    [open, setOpen] = useState(false);
  const f = flavors[active];
  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.from(".hero h1", {
        y: 65,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      });
      gsap.from(".hero-note", { opacity: 0, y: 20, delay: 0.5 });
      gsap.utils
        .toArray(".reveal")
        .forEach((el) =>
          gsap.from(el, {
            y: 65,
            opacity: 0,
            duration: 0.9,
            scrollTrigger: { trigger: el, start: "top 88%" },
          }),
        );
    });
    return () => ctx.revert();
  }, []);
  return (
    <main style={{ "--bg": f.bg, "--ink": f.ink }}>
      <header>
        <a className="logo" href="#">
          icecream<span>parlour.</span>
        </a>
        <nav>
          <a href="#flavors">Flavours</a>
          <a href="#story">Our story</a>
        </nav>
        <button onClick={() => setOpen(true)}>Bag ({bag.length}) ↗</button>
      </header>
      <section className="hero">
        <div className="eyebrow">THE GOOD KIND OF COLD • MEET THE CREW</div>
        <h1>
          Meet the
          <br />
          Scoop Squad.
        </h1>
        <div className="model">
          <Squad />
        </div>
        <div className="hero-note">
          <small>0{active + 1} / 04 — THE SCOOP</small>
          <h2>{f.name}</h2>
          <p>{f.note}</p>
          <button
            className="solid"
            onClick={() => {
              setBag([...bag, f]);
              setOpen(true);
            }}
          >
            Get a scoop — ${f.price} ↗
          </button>
        </div>
        <div className="switcher">
          {flavors.map((x, i) => (
            <button
              key={x.name}
              aria-label={x.name}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              style={{ background: x.color }}
              className={active === i ? "selected" : ""}
            />
          ))}
        </div>
        <div className="drag">✳ MOVE YOUR MOUSE TO SAY HELLO</div>
      </section>
      <div className="ticker">
        <div>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>GOOD MOOD FOOD ✳ MADE TO MELT ✳ </span>
          ))}
        </div>
      </div>
      <section id="flavors" className="flavors">
        <div className="reveal">
          <small>01 / THE MENU</small>
          <h2>
            Pick your
            <br />
            happy place.
          </h2>
        </div>
        <div className="cards">
          {flavors.map((x, i) => (
            <article
              className="reveal"
              key={x.name}
              style={{ background: x.bg, color: x.ink }}
            >
              <div className="mini">
                <Scene color={x.color} />
              </div>
              <small>FLAVOUR 0{i + 1}</small>
              <h3>{x.name}</h3>
              <p>{x.note}</p>
              <button
                onClick={() => {
                  setBag([...bag, x]);
                  setOpen(true);
                }}
              >
                Add to bag · ${x.price} +
              </button>
            </article>
          ))}
        </div>
      </section>
      <section id="story" className="story reveal">
        <small>02 / A LITTLE ABOUT US</small>
        <h2>
          Less ordinary.
          <br />
          More <em>extra scoop.</em>
        </h2>
        <p>
          Small batches, big feelings. A little sweetness for the everyday
          moments that deserve celebrating.
        </p>
        <a className="solid" href="#flavors">
          Find your flavour ↗
        </a>
      </section>
      <footer>
        <div className="logo">
          icecream<span>parlour.</span>
        </div>
        <p>Life tastes better frozen.</p>
        <small>© 2026 • Concept storefront</small>
      </footer>
      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <aside
            role="dialog"
            aria-label="Shopping bag"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setOpen(false)}>Close ×</button>
            <h2>Your scoops.</h2>
            {bag.length === 0 ? (
              <p>Your bag is empty.</p>
            ) : (
              bag.map((x, i) => (
                <div className="bagline" key={i}>
                  {x.name} · ${x.price}
                  <button onClick={() => setBag(bag.filter((_, j) => j !== i))}>
                    Remove
                  </button>
                </div>
              ))
            )}
            <h3>Total: ${bag.reduce((a, x) => a + x.price, 0)}</h3>
            <p>Demo store — no real orders or payments.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
