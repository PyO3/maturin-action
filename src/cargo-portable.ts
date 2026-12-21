import * as path from 'path'

/** glibc version of each manylinux policy named by its PEP 600 alias */
const GLIBC_ALIASES: Record<string, string> = {
  '2010': '2_12',
  '2014': '2_17'
}

/** maturin options that take platform compatibility tags */
const COMPATIBILITY_OPTIONS = ['--compatibility', '--manylinux']

/**
 * The lowest manylinux policy that maturin's `--compatibility` option (or its
 * `--manylinux` alias) asks for, like `2_17`, or '' when it names none. The
 * option takes any number of values and can repeat.
 */
export function manylinuxPolicy(args: string[]): string {
  const values: string[] = []
  args.forEach((arg, index) => {
    const [option, value] = arg.split(/=(.*)/s)
    if (!COMPATIBILITY_OPTIONS.includes(option)) {
      return
    }
    if (value !== undefined) {
      values.push(value)
      return
    }
    for (const next of args.slice(index + 1)) {
      if (next.startsWith('-')) {
        break
      }
      values.push(next)
    }
  })
  const policies = values
    .map(value => value.replace(/^manylinux_?/, ''))
    .map(value => GLIBC_ALIASES[value] || value)
    .filter(value => /^2_\d+$/.test(value))
    .map(value => Number(value.slice(2)))
  return policies.length > 0 ? `2_${Math.min(...policies)}` : ''
}

/**
 * cargo-portable target spec for a Rust target and a manylinux policy from
 * manylinuxPolicy. glibc targets get the glibc version of the policy as a
 * suffix, like `x86_64-unknown-linux-gnu.2.17`. Other targets, and no policy,
 * keep cargo-portable's default.
 */
export function cargoPortableTarget(target: string, policy: string): string {
  if (policy && target.includes('-linux-gnu')) {
    return `${target}.${policy.replace('_', '.')}`
  }
  return target
}

/** Whether `cargo portable env` of this release can print JSON */
export function supportsEnvJson(version: string): boolean {
  const [major, minor, patch] = version.split('.').map(Number)
  return major > 0 || minor > 9 || (minor === 9 && patch >= 1)
}

/** Add the output of `cargo portable env --json` to env */
export function applyEnvJson(json: string, env: Record<string, string>): void {
  const config = JSON.parse(json) as {
    env: Record<string, string>
    path_prepend: string[]
    path_append: string[]
  }
  Object.assign(env, config.env)
  env.PATH = [...config.path_prepend, env.PATH ?? '', ...config.path_append]
    .filter(Boolean)
    .join(path.delimiter)
}
