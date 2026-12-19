/** glibc version of each manylinux policy named by its PEP 600 alias */
const GLIBC_ALIASES: Record<string, string> = {
  '2010': '2_12',
  '2014': '2_17'
}

/**
 * cargo-portable target spec for a Rust target and a `--manylinux` value with
 * any leading `manylinux`/`manylinux_` stripped. glibc targets get the glibc
 * version of the policy as a suffix, like `x86_64-unknown-linux-gnu.2.17`.
 * Other targets and policies like `auto` keep cargo-portable's default.
 */
export function cargoPortableTarget(target: string, manylinux: string): string {
  const glibc = (GLIBC_ALIASES[manylinux] || manylinux).match(/^2_(\d+)$/)
  if (glibc && target.includes('-linux-gnu')) {
    return `${target}.2.${glibc[1]}`
  }
  return target
}
