import type { ReactNode } from 'react'
import brassGarden from '@/assets/samples/brass-garden.png'
import nightFerry from '@/assets/samples/night-ferry.png'
import orbitPost from '@/assets/samples/orbit-post.png'
import { BrassGardenArt, NightFerryArt, OrbitPostArt } from './SampleArt'

export type SampleGame = { id: string; title: string; art: ReactNode; screen: string; scene: string }

/** Invented for PocketArc, so public pages never borrow a publisher's art. They are pictures, not playable games. */
export const SAMPLE_GAMES: SampleGame[] = [
  { id: 'night-ferry', title: 'Night Ferry', art: <NightFerryArt/>, screen: nightFerry, scene: 'A small ferry crosses a harbour under a full moon.' },
  { id: 'brass-garden', title: 'Brass Garden', art: <BrassGardenArt/>, screen: brassGarden, scene: 'A gardener stands on a path between flower beds.' },
  { id: 'orbit-post', title: 'Orbit Post', art: <OrbitPostArt/>, screen: orbitPost, scene: 'A mail rocket flies past a red planet.' },
]
