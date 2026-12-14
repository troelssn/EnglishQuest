import type { RoomContent } from '../../content'
import type { Level } from '../../quiz'

export type GameProps = {
  content: RoomContent
  level: Level
  onFinish: (correct: number, total: number) => void
}
