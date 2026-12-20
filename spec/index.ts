import {createBuiltInRegistry} from '@engine/registry-presets'
import {Scene} from '@engine/simulation/scene'
import type {SceneData} from '@engine/simulation/types'
import type {SceneFactory, VerifyParams} from '@engine/verification/verifier'
import {buildSystems} from './bootstrap'
import {level1Assertions} from './assertions/level-1'
import {level1Trajectory} from './trajectories/level-1'
import stage from './scenes/level-1.json'

export const level1SceneData = stage as SceneData
export const sceneFactory: SceneFactory = verifyMode => {
  const registry = createBuiltInRegistry()
  const systems = buildSystems()
  return new Scene(stage.id,{systems,registry,verifyMode})
}
export const verifyParams: VerifyParams = {
  assertions: level1Assertions, trajectory: level1Trajectory, sceneData: level1SceneData,
}
export {sceneFactory as level1SceneFactory, verifyParams as level1VerifyParams}
