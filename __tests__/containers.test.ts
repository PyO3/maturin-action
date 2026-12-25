import assert from 'node:assert/strict'
import * as fs from 'node:fs'
import {test} from 'node:test'
import {
  DEFAULT_CONTAINERS,
  DEFAULT_TARGET,
  defaultImage
} from '../src/containers.js'

// Architecture names used in image tags, by Rust target architecture
const IMAGE_ARCH: Record<string, string[]> = {
  x86_64: ['x86_64'],
  i586: ['i586'],
  i686: ['i686'],
  aarch64: ['aarch64'],
  arm: ['arm'],
  armv5te: ['armv5te'],
  armv7: ['armv7'],
  powerpc64: ['ppc64', 'powerpc64'],
  powerpc64le: ['ppc64le', 'powerpc64le'],
  s390x: ['s390x'],
  riscv64gc: ['riscv64', 'riscv64gc'],
  loongarch64: ['loongarch64']
}

// Image architectures each host can run without QEMU
const HOST_ARCH: Record<string, string[]> = {
  x64: ['x86_64', 'i686'],
  arm64: ['aarch64'],
  riscv64: ['riscv64']
}

type ParsedImage = {
  policy?: string // undefined: one image for every musllinux policy
  arch: string
  native: boolean
}

function parseImage(image: string): ParsedImage {
  let m = image.match(
    /^quay\.io\/pypa\/(manylinux\d{4}|(?:many|musl)linux_\d+_\d+)_(\w+):latest$/
  )
  if (m) return {policy: m[1], arch: m[2], native: true}
  m = image.match(
    /^(?:ghcr\.io\/rust-cross|messense)\/(manylinux\d{4}|manylinux_\d+_\d+)-cross:(\w+)$/
  )
  if (m) return {policy: m[1], arch: m[2], native: false}
  m = image.match(
    /^ghcr\.io\/rust-cross\/rust-musl-cross:(\w+)-musl(?:eabi(?:hf)?)?$/
  )
  if (m) return {arch: m[1], native: false}
  assert.fail(`unrecognized image ${image}: teach parseImage about it`)
}

// The policy a `manylinux` key selects, written independently of the table
function policyName(key: string): string {
  if (key.startsWith('musllinux_')) return key
  if (key === '2_12') return 'manylinux2010'
  if (key === '2_17') return 'manylinux2014'
  if (/^\d{4}$/.test(key)) return `manylinux${key}`
  return `manylinux_${key}`
}

const entries = Object.entries(DEFAULT_CONTAINERS).flatMap(([host, targets]) =>
  Object.entries(targets).flatMap(([target, keys]) =>
    Object.entries(keys).map(([key, image]) => ({
      what: `${host} ${target} ${key}: ${image}`,
      host,
      target,
      key,
      image
    }))
  )
)

test('every target has an auto image that one of its keys also selects', () => {
  for (const [host, targets] of Object.entries(DEFAULT_CONTAINERS)) {
    for (const [target, {auto, ...keys}] of Object.entries(targets)) {
      assert.ok(auto, `${host} ${target}: no auto image`)
      assert.ok(
        Object.values(keys).includes(auto),
        `${host} ${target}: auto ${auto} is not selected by any key`
      )
    }
  }
})

test('keys match the libc of their target', () => {
  for (const {what, target, key} of entries) {
    if (key === 'auto') continue
    assert.equal(key.startsWith('musllinux_'), target.includes('-musl'), what)
  }
})

test('keys select an image for the same policy', () => {
  for (const {what, key, image} of entries) {
    if (key === 'auto') continue
    const {policy} = parseImage(image)
    if (policy === undefined) {
      assert.ok(key.startsWith('musllinux_'), what)
    } else {
      assert.equal(policy, policyName(key), what)
    }
  }
})

test('images are for the target architecture', () => {
  for (const {what, target, image} of entries) {
    const arch = target.split('-')[0]
    assert.ok(IMAGE_ARCH[arch], `add ${arch} to IMAGE_ARCH`)
    assert.ok(IMAGE_ARCH[arch].includes(parseImage(image).arch), what)
  }
})

test('native images run on the host without QEMU', () => {
  for (const {what, host, image} of entries) {
    const {arch, native} = parseImage(image)
    if (!native) continue
    assert.ok(HOST_ARCH[host], `add ${host} to HOST_ARCH`)
    assert.ok(HOST_ARCH[host].includes(arch), what)
  }
})

test('defaultImage', () => {
  for (const [host, target] of Object.entries(DEFAULT_TARGET)) {
    const auto = defaultImage(host, '', 'auto')
    assert.ok(auto, `${host}: no auto image for ${target}`)
    assert.equal(auto, defaultImage(host, target, 'auto'), host)
  }
  assert.equal(defaultImage('x64', '', 'no-such-key'), undefined)
  assert.equal(defaultImage('ia32', '', 'auto'), undefined)
})

const RUNNER_ARCH: Record<string, string> = {
  x64: 'x86_64',
  arm64: 'aarch64',
  riscv64: 'riscv64'
}

// Order of `manylinux` keys: auto, then by glibc or musl version, with a PEP
// 600 alias before the policy it names
function keyOrder(key: string): number[] {
  if (key === 'auto') {
    return [0]
  }
  const alias = {'2010': [2, 12], '2014': [2, 17]}[key]
  if (alias) {
    return [1, ...alias, 0]
  }
  return [1, ...(key.match(/\d+/g) ?? []).map(Number), 1]
}

function compareKeys(a: string, b: string): number {
  const [x, y] = [keyOrder(a), keyOrder(b)]
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) {
      return (x[i] ?? 0) - (y[i] ?? 0)
    }
  }
  return 0
}

// Whether PyPI accepts wheels for the target, which the README explains for
// every `false`. Its list of platform tags is in
// https://github.com/pypi/warehouse/blob/main/warehouse/utils/wheel.py
const ON_PYPI: Record<string, boolean> = {
  'aarch64-unknown-linux-gnu': true,
  'aarch64-unknown-linux-musl': true,
  'arm-unknown-linux-musleabi': false,
  'arm-unknown-linux-musleabihf': false,
  'armv5te-unknown-linux-musleabi': false,
  'armv7-unknown-linux-gnueabihf': true,
  'armv7-unknown-linux-musleabi': false,
  'armv7-unknown-linux-musleabihf': true,
  'i586-unknown-linux-musl': true,
  'i686-unknown-linux-gnu': true,
  'i686-unknown-linux-musl': true,
  'loongarch64-unknown-linux-gnu': false,
  'loongarch64-unknown-linux-musl': false,
  'powerpc64-unknown-linux-gnu': true,
  'powerpc64-unknown-linux-musl': false,
  'powerpc64le-unknown-linux-gnu': true,
  'powerpc64le-unknown-linux-musl': true,
  'riscv64gc-unknown-linux-gnu': true,
  'riscv64gc-unknown-linux-musl': true,
  's390x-unknown-linux-gnu': true,
  'x86_64-unknown-linux-gnu': true,
  'x86_64-unknown-linux-musl': true
}

function markdownTable(rows: string[][]): string {
  const widths = rows[0].map((_, i) =>
    Math.max(...rows.map(row => row[i].length))
  )
  const [header, ...lines] = rows.map(
    row => `| ${row.map((cell, i) => cell.padEnd(widths[i])).join(' | ')} |`
  )
  const separator = `| ${widths.map(width => '-'.repeat(width)).join(' | ')} |`
  return [header, separator, ...lines].join('\n')
}

/** `manylinux` versions with a default image, the one `auto` uses in bold */
function versions(images: Record<string, string> = {}): string {
  // The README text covers the other names, musllinux_1_1, which has the image
  // of musllinux_1_2, and 2_12, whose glibc is too old for rustup
  const skipped = ['auto', '2010', '2_12', '2014', 'musllinux_1_1']
  const keys = Object.keys(images)
    .filter(key => !skipped.includes(key))
    .sort(compareKeys)
  const auto = keys.filter(key => images[key] === images.auto).pop()
  return keys.map(key => (key === auto ? `**${key}**` : key)).join(', ')
}

/** The README table of targets: glibc first, then musl */
function targetsTable(): string {
  const hosts = Object.keys(DEFAULT_CONTAINERS)
  const targets = [
    ...new Set(Object.values(DEFAULT_CONTAINERS).flatMap(Object.keys))
  ].sort(
    (a, b) =>
      Number(a.includes('-musl')) - Number(b.includes('-musl')) ||
      a.localeCompare(b)
  )
  return markdownTable([
    ['Target', 'PyPI', ...hosts.map(host => `${RUNNER_ARCH[host]} runner`)],
    ...targets.map(target => {
      assert.ok(target in ON_PYPI, `add ${target} to ON_PYPI`)
      return [
        `\`${target}\``,
        ON_PYPI[target] ? '✅' : '❌',
        ...hosts.map(host => versions(DEFAULT_CONTAINERS[host][target]))
      ]
    })
  ])
}

/** The README table of default images: one row per target, image and keys */
function containersTable(): string {
  const rows = new Map<string, string[]>()
  for (const [host, targets] of Object.entries(DEFAULT_CONTAINERS)) {
    for (const [target, images] of Object.entries(targets)) {
      const keysByImage = new Map<string, string[]>()
      for (const [key, image] of Object.entries(images)) {
        keysByImage.set(image, [...(keysByImage.get(image) ?? []), key])
      }
      for (const [image, keys] of keysByImage) {
        const row = [target, keys.sort(compareKeys).join(', '), image].join(
          '\0'
        )
        rows.set(row, [...(rows.get(row) ?? []), RUNNER_ARCH[host]])
      }
    }
  }
  const runnerOrder = Object.values(RUNNER_ARCH)
  const lines = [...rows]
    .map(([row, runners]) => {
      const [target, keys, image] = row.split('\0')
      return {target, runners, keys, image}
    })
    .sort(
      (a, b) =>
        a.target.localeCompare(b.target) ||
        runnerOrder.indexOf(a.runners[0]) - runnerOrder.indexOf(b.runners[0]) ||
        compareKeys(a.keys.split(', ')[0], b.keys.split(', ')[0])
    )
    .map(({target, runners, keys, image}) => [
      `\`${target}\``,
      runners.join(', '),
      keys,
      image
    ])
  return markdownTable([
    ['Target', 'Runner', '`manylinux`', 'Default container'],
    ...lines
  ])
}

test('the README lists every target and default image', () => {
  const readme = fs.readFileSync('README.md', 'utf8').replace(/\r\n/g, '\n')
  for (const table of [targetsTable(), containersTable()]) {
    assert.ok(
      readme.includes(`\n${table}\n`),
      `README.md needs this table:\n\n${table}\n`
    )
  }
})
