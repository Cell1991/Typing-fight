export type EnemyKind = 'dummy' | 'slime' | 'chest' | 'mushroom' | 'dragon'

export interface EnemyTemplate {
  kind: EnemyKind
  name: string
  subtitle: string
  baseHp: number
}

const ENEMY_ROTATION: readonly EnemyTemplate[] = [
  {
    kind: 'dummy',
    name: 'Straw Dummy',
    subtitle: 'Training Target',
    baseHp: Number.POSITIVE_INFINITY,
  },
]

export interface StageEnemy extends EnemyTemplate {
  stage: number
  maxHp: number
}

export function getEnemyForStage(stage: number): StageEnemy {
  const template = ENEMY_ROTATION[0]!
  return {
    ...template,
    stage,
    maxHp: template.baseHp,
  }
}
