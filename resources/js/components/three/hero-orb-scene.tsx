import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';

type HeroOrbSceneProps = {
    animate?: boolean;
};

function Orb({ animate }: { animate: boolean }) {
    const meshRef = useRef<Mesh>(null);

    useFrame((_, delta) => {
        if (!animate || !meshRef.current) {
            return;
        }

        meshRef.current.rotation.y += delta * 0.18;
        meshRef.current.rotation.x += delta * 0.06;
    });

    return (
        <mesh ref={meshRef}>
            <icosahedronGeometry args={[1.6, 1]} />
            <meshStandardMaterial
                color="#d4af37"
                wireframe
                emissive="#0f766e"
                emissiveIntensity={0.35}
                metalness={0.6}
                roughness={0.3}
            />
        </mesh>
    );
}

/**
 * Lightweight, isolated WebGL accent — a slowly rotating wireframe orb evoking
 * a sonar/sea motif. Default export so it can be lazy-loaded. Never imported
 * directly into a page; always go through `LazyWebglHero`.
 */
export default function HeroOrbScene({ animate = true }: HeroOrbSceneProps) {
    return (
        <Canvas
            camera={{ position: [0, 0, 5], fov: 45 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true }}
            style={{ width: '100%', height: '100%' }}
        >
            <ambientLight intensity={0.6} />
            <directionalLight position={[3, 4, 5]} intensity={1.1} />
            <Orb animate={animate} />
        </Canvas>
    );
}
