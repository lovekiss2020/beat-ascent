import {Verifier} from '@engine/verification/verifier'
import {sceneFactory, verifyParams} from '../spec/index'

const suite = new Verifier(sceneFactory)
const result = suite.verify({...verifyParams, determinismAudit: true})
const {passed,ticksRun,finalState,failedAssertions,nonDeterministic} = result
console.log(JSON.stringify({passed,ticksRun,finalState,failedAssertions,nonDeterministic}, null, 2))
if (!result.passed) process.exitCode = 1
