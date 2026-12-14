import type { Appearance } from '../appearance'

const HEAD = 0.9 // height of the head's centre, metres

// The player's figure, built from simple shapes in the colours and styles the child picked.
export function Figure({ look }: { look: Appearance }) {
  const skin = <meshStandardMaterial color={look.skin} />
  const hair = <meshStandardMaterial color={look.hair} />
  const shirt = <meshStandardMaterial color={look.shirt} />
  const trousers = <meshStandardMaterial color={look.trousers} />
  return (
    <group>
      {/* Legs */}
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 0.17, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.06, 0.34, 10]} />
          {trousers}
        </mesh>
      ))}
      {/* Body and arms */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.2, 6, 12]} />
        {shirt}
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.2, 0.52, 0]} rotation={[0, 0, side * 0.15]} castShadow>
            <capsuleGeometry args={[0.05, 0.2, 4, 8]} />
            {shirt}
          </mesh>
          <mesh position={[side * 0.215, 0.36, 0]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            {skin}
          </mesh>
        </group>
      ))}
      {/* Head and face */}
      <mesh position={[0, HEAD, 0]} castShadow>
        <sphereGeometry args={[0.17, 20, 16]} />
        {skin}
      </mesh>
      {[-0.06, 0.06].map((x) => (
        <mesh key={x} position={[x, HEAD + 0.03, 0.15]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
      <mesh position={[0, HEAD - 0.05, 0.16]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.04, 0.01, 6, 12, Math.PI]} />
        <meshStandardMaterial color="#b4443f" />
      </mesh>
      <Hair style={look.hairStyle} material={hair} />
      <Hat hat={look.hat} colour={look.shirt} />
    </group>
  )
}

function Hair({ style, material }: { style: Appearance['hairStyle']; material: React.ReactNode }) {
  return (
    <>
      <mesh position={[0, HEAD + 0.03, -0.01]} castShadow>
        <sphereGeometry args={[0.18, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {material}
      </mesh>
      {style === 'long' && (
        <mesh position={[0, HEAD - 0.1, -0.09]} castShadow>
          <boxGeometry args={[0.34, 0.36, 0.1]} />
          {material}
        </mesh>
      )}
      {style === 'ponytail' && (
        <>
          <mesh position={[0, HEAD + 0.04, -0.19]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            {material}
          </mesh>
          <mesh position={[0, HEAD - 0.1, -0.22]} castShadow>
            <capsuleGeometry args={[0.05, 0.16, 4, 8]} />
            {material}
          </mesh>
        </>
      )}
      {style === 'pigtails' &&
        [-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.2, HEAD - 0.06, -0.03]} castShadow>
            <capsuleGeometry args={[0.06, 0.1, 4, 8]} />
            {material}
          </mesh>
        ))}
      {style === 'bun' && (
        <mesh position={[0, HEAD + 0.21, -0.04]} castShadow>
          <sphereGeometry args={[0.09, 14, 12]} />
          {material}
        </mesh>
      )}
    </>
  )
}

function Hat({ hat, colour }: { hat: Appearance['hat']; colour: string }) {
  if (hat === 'cap') {
    return (
      <>
        <mesh position={[0, HEAD + 0.12, 0]} castShadow>
          <sphereGeometry args={[0.19, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={colour} />
        </mesh>
        <mesh position={[0, HEAD + 0.12, 0.17]}>
          <boxGeometry args={[0.22, 0.02, 0.16]} />
          <meshStandardMaterial color={colour} />
        </mesh>
      </>
    )
  }
  if (hat === 'crown') {
    return (
      <mesh position={[0, HEAD + 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.12, 0.12, 5, 1, true]} />
        <meshStandardMaterial color="#f5c518" metalness={0.7} roughness={0.25} side={2} />
      </mesh>
    )
  }
  if (hat === 'bow') {
    return (
      <group position={[0.1, HEAD + 0.17, 0.02]} rotation={[0, 0, -0.4]}>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.06, 0, 0]} scale={[1, 0.7, 0.5]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial color="#ff4fa3" />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#e0337f" />
        </mesh>
      </group>
    )
  }
  if (hat === 'headphones') {
    return (
      <>
        <mesh position={[0, HEAD + 0.02, 0]}>
          <torusGeometry args={[0.2, 0.025, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.19, HEAD, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.05, 16]} />
            <meshStandardMaterial color={colour} />
          </mesh>
        ))}
      </>
    )
  }
  return null
}
