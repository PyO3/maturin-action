import {existsSync, readdirSync} from 'fs'
import * as path from 'path'

export type CommandRunner = (
  command: string,
  args: string[],
  options?: {ignoreReturnCode?: boolean}
) => Promise<number>

async function removeHostArtifact(
  artifact: string,
  run: CommandRunner,
  allowRunAsRoot: boolean
): Promise<void> {
  if (allowRunAsRoot) {
    await run('rm', ['-rf', artifact], {ignoreReturnCode: true})
  } else {
    await run('sudo', ['rm', '-rf', artifact], {ignoreReturnCode: true})
  }
}

/**
 * Remove host-built Cargo build scripts and proc-macro shared objects before a
 * containerized build so they are not reused inside the container.
 */
export async function cleanupHostBuildScripts(
  targetDir: string,
  run: CommandRunner,
  allowRunAsRoot: boolean
): Promise<void> {
  for (const profile of ['debug', 'release']) {
    const profileDir = path.join(targetDir, profile)
    const buildDir = path.join(profileDir, 'build')
    if (existsSync(buildDir)) {
      await removeHostArtifact(buildDir, run, allowRunAsRoot)
    }
    const depsDir = path.join(profileDir, 'deps')
    if (existsSync(depsDir)) {
      const sharedObjects = readdirSync(depsDir)
        .filter(name => name.endsWith('.so'))
        .sort()
      for (const name of sharedObjects) {
        await removeHostArtifact(path.join(depsDir, name), run, allowRunAsRoot)
      }
    }
  }
}
