import assert from 'node:assert/strict'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import {test} from 'node:test'
import {
  cleanupHostBuildScripts,
  type CommandRunner
} from '../src/host-artifacts.js'

function tempTargetDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'maturin-action-test-'))
}

function recordingRunner(): {
  calls: {command: string; args: string[]}[]
  run: CommandRunner
} {
  const calls: {command: string; args: string[]}[] = []
  return {
    calls,
    run: async (command, args) => {
      calls.push({command, args})
      return 0
    }
  }
}

test('removes release build scripts when no debug build scripts exist', async () => {
  const targetDir = tempTargetDir()
  try {
    const releaseBuildDir = path.join(targetDir, 'release', 'build')
    fs.mkdirSync(releaseBuildDir, {recursive: true})
    const {calls, run} = recordingRunner()

    await cleanupHostBuildScripts(targetDir, run, true)

    assert.deepEqual(calls, [{command: 'rm', args: ['-rf', releaseBuildDir]}])
  } finally {
    fs.rmSync(targetDir, {recursive: true, force: true})
  }
})

test('removes host proc-macro shared objects from dependency directories', async () => {
  const targetDir = tempTargetDir()
  try {
    const debugDeps = path.join(targetDir, 'debug', 'deps')
    const releaseDeps = path.join(targetDir, 'release', 'deps')
    const debugProcMacro = path.join(debugDeps, 'libdebug_macro-123.so')
    const releaseProcMacro = path.join(releaseDeps, 'librelease_macro-456.so')
    const releaseRlib = path.join(releaseDeps, 'libdependency-789.rlib')
    fs.mkdirSync(debugDeps, {recursive: true})
    fs.mkdirSync(releaseDeps, {recursive: true})
    fs.writeFileSync(debugProcMacro, '')
    fs.writeFileSync(releaseProcMacro, '')
    fs.writeFileSync(releaseRlib, '')
    const {calls, run} = recordingRunner()

    await cleanupHostBuildScripts(targetDir, run, true)

    assert.deepEqual(
      calls.map(call => call.args[1]),
      [debugProcMacro, releaseProcMacro]
    )
  } finally {
    fs.rmSync(targetDir, {recursive: true, force: true})
  }
})

test('uses sudo when the runner cannot run as root', async () => {
  const targetDir = tempTargetDir()
  try {
    const debugBuildDir = path.join(targetDir, 'debug', 'build')
    fs.mkdirSync(debugBuildDir, {recursive: true})
    const {calls, run} = recordingRunner()

    await cleanupHostBuildScripts(targetDir, run, false)

    assert.deepEqual(calls, [
      {command: 'sudo', args: ['rm', '-rf', debugBuildDir]}
    ])
  } finally {
    fs.rmSync(targetDir, {recursive: true, force: true})
  }
})

test('does nothing when there are no host build artifacts', async () => {
  const targetDir = tempTargetDir()
  try {
    const {calls, run} = recordingRunner()

    await cleanupHostBuildScripts(targetDir, run, true)

    assert.deepEqual(calls, [])
  } finally {
    fs.rmSync(targetDir, {recursive: true, force: true})
  }
})
