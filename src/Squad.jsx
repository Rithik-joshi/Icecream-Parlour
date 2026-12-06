import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
function Ball({ p = [0, 0, 0], s = [1, 1, 1], c = "#fff", r = 0 }) {
  return (
    <mesh position={p} scale={s} rotation={[0, 0, r]}>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color={c} roughness={0.58} />
    </mesh>
  );
}
function Tube({ points, c, r = 0.065 }) {
  return (
    <mesh>
      <tubeGeometry
        args={[
          new THREE.CatmullRomCurve3(
            points.map((p) => new THREE.Vector3(...p)),
          ),
          24,
          r,
          10,
          false,
        ]}
      />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Character({ x, z = 0, color, kind, i }) {
  const ref = useRef(),
    arm = useRef(),
    eyes = useRef();
  const dark = "#472737";
  useFrame(({ clock, pointer }) => {
    let t = clock.elapsedTime;
    ref.current.position.y = 0.12 + Math.abs(Math.sin(t * 2 + i)) * 0.19;
    ref.current.rotation.z = Math.sin(t * 2 + i) * 0.09;
    ref.current.rotation.y = pointer.x * 0.24 + Math.sin(t + i) * 0.12;
    arm.current.rotation.z = Math.sin(t * 4 + i) * 0.35;
    eyes.current.scale.y = Math.sin(t * 1.2 + i) > 0.985 ? 0.12 : 1;
  });
  let cone = kind === 0,
    round = kind === 2;
  return (
    <group position={[x, 0, z]}>
      <group ref={ref}>
        <group position={[0, 0.52, 0]}>
          {[-1, 1].map((k) => (
            <group key={k} position={[k * 0.23, 0, 0]}>
              <Tube
                points={[
                  [0, 0, 0],
                  [k * 0.04, -0.25, 0],
                  [0, -0.46, 0.08],
                ]}
                c={dark}
              />
              <Ball p={[0, -0.46, 0.15]} s={[0.16, 0.09, 0.22]} c="#fff1df" />
            </group>
          ))}
        </group>
        {cone ? (
          <>
            <mesh position={[0, 1.02, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.55, 1.1, 48]} />
              <meshStandardMaterial color="#d9a05d" />
            </mesh>
            {[-1, 1].map((d) =>
              Array.from({ length: 9 }, (_, j) => (
                <Tube
                  key={d + ":" + j}
                  c="#f4c587"
                  r={0.014}
                  points={Array.from({ length: 25 }, (_, k) => {
                    let t = k / 24,
                      a = (j * 2 * Math.PI) / 9 + d * t * 4;
                    return [
                      Math.cos(a) * (0.55 * t + 0.01),
                      0.47 + t * 1.1,
                      Math.sin(a) * (0.55 * t + 0.01),
                    ];
                  })}
                />
              )),
            )}
            <Ball p={[0, 1.77, 0]} s={[0.65, 0.65, 0.59]} c={color} />
            {Array.from({ length: 12 }, (_, j) => (
              <Ball
                key={j}
                p={[
                  Math.cos(j * 0.524) * 0.49,
                  1.49,
                  Math.sin(j * 0.524) * 0.46,
                ]}
                s={[0.19, 0.15, 0.19]}
                c={color}
              />
            ))}
          </>
        ) : round ? (
          <>
            <RoundedBox
              args={[0.22, 0.7, 0.16]}
              radius={0.07}
              position={[0, 0.62, 0]}
            >
              <meshStandardMaterial color="#d9a05d" />
            </RoundedBox>
            <Ball p={[0, 1.42, 0]} s={[0.65, 0.77, 0.34]} c={color} />
            <Ball p={[0, 1.75, 0.015]} s={[0.61, 0.43, 0.35]} c="#754333" />
          </>
        ) : (
          <>
            <RoundedBox
              args={[1.02, 1.52, 0.66]}
              radius={0.24}
              position={[0, 1.38, 0]}
            >
              <meshStandardMaterial color={color} />
            </RoundedBox>
            <RoundedBox
              args={[0.22, 0.56, 0.16]}
              radius={0.07}
              position={[0, 2.29, 0]}
            >
              <meshStandardMaterial color="#e4bb7f" />
            </RoundedBox>
            {kind === 3 &&
              Array.from({ length: 4 }, (_, j) => (
                <Ball
                  key={j}
                  p={[0, 0.94 + j * 0.29, 0.03]}
                  s={[0.55, 0.13, 0.35]}
                  c="#b8f0c5"
                  r={0.12}
                />
              ))}
          </>
        )}
        <group
          ref={eyes}
          position={[0, cone ? 1.86 : 1.56, cone ? 0.54 : 0.34]}
        >
          {[-1, 1].map((k) => (
            <group key={k} position={[k * 0.19, 0, 0]}>
              <Ball s={[0.13, 0.16, 0.065]} c="#fffaf0" />
              <Ball
                p={[0.025, -0.015, 0.06]}
                s={[0.065, 0.085, 0.035]}
                c={dark}
              />
              <Ball
                p={[0.045, 0.025, 0.09]}
                s={[0.022, 0.022, 0.012]}
                c="white"
              />
            </group>
          ))}
        </group>
        <Tube
          points={[
            [-0.13, cone ? 1.61 : 1.31, cone ? 0.58 : 0.36],
            [0, cone ? 1.55 : 1.25, cone ? 0.61 : 0.39],
            [0.13, cone ? 1.61 : 1.31, cone ? 0.58 : 0.36],
          ]}
          c={dark}
          r={0.025}
        />
        {[-1, 1].map((k) => (
          <Ball
            key={k}
            p={[k * 0.34, cone ? 1.68 : 1.38, cone ? 0.48 : 0.32]}
            s={[0.09, 0.045, 0.035]}
            c="#ed7992"
          />
        ))}
        <group position={[-0.46, 1.3, 0]}>
          <Tube
            points={[
              [0, 0, 0],
              [-0.23, -0.18, 0.08],
              [-0.33, 0.04, 0.14],
            ]}
            c={color}
          />
          <Ball p={[-0.33, 0.04, 0.14]} s={[0.1, 0.12, 0.09]} c={color} />
        </group>
        <group ref={arm} position={[0.46, 1.3, 0]}>
          <Tube
            points={[
              [0, 0, 0],
              [0.25, 0.1, 0.08],
              [0.33, 0.42, 0.13],
            ]}
            c={color}
          />
          <Ball p={[0.33, 0.42, 0.13]} s={[0.11, 0.13, 0.09]} c={color} />
        </group>
        {Array.from({ length: 18 }, (_, j) => {
          let a = j * 2.399,
            y = 0.85 + (j % 7) * 0.14;
          return !cone && j % 3 !== 0 ? (
            <Ball
              key={j}
              p={[Math.sin(a) * 0.39, y, 0.34]}
              s={[0.018, 0.06, 0.018]}
              r={a}
              c={["#fff0ad", "#fffcf1", "#d06b9e"][j % 3]}
            />
          ) : null;
        })}
      </group>
    </group>
  );
}
export default function Squad() {
  return (
    <Canvas camera={{ position: [0, 3.1, 9], fov: 39 }} dpr={[1, 1.6]}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[-4, 7, 5]} intensity={3} />
      <directionalLight position={[4, 4, -3]} intensity={2} />
      <group position={[0, -1.35, 0]}>
        <Character x={-2.05} z={-0.5} color="#75cda3" kind={3} i={0} />
        <Character x={-0.85} z={-0.65} color="#f9c477" kind={0} i={1} />
        <Character x={0.65} z={-0.55} color="#f7a6b9" kind={0} i={2} />
        <Character x={-1.05} z={0.85} color="#f7a3ae" kind={1} i={3} />
        <Character x={1.1} z={0.85} color="#e88da9" kind={2} i={4} />
        <ContactShadows
          position={[0, -0.03, 0]}
          scale={9}
          opacity={0.45}
          blur={2.5}
          far={4}
        />
      </group>
    </Canvas>
  );
}
