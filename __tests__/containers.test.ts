import assert from 'node:assert/strict'
import {test} from 'node:test'
import {
  DEFAULT_CONTAINERS,
  DEFAULT_TARGET,
  defaultImage
} from '../src/containers.js'

// Architecture names used in image tags, by Rust target architecture
const IMAGE_ARCH: Record<string, string[]> = {
  x86_64: ['x86_64'],
  i686: ['i686'],
  aarch64: ['aarch64'],
  arm: ['arm'],
  armv7: ['armv7'],
  powerpc64: ['ppc64'],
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

// Native images for another architecture, which need QEMU (see README.md)
const NEEDS_QEMU = new Set(['quay.io/pypa/manylinux_2_39_riscv64:latest'])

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
    /^ghcr\.io\/rust-cross\/rust-musl-cross:(\w+)-musl(?:eabihf)?$/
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

test('native images run on the host without QEMU, unless known', () => {
  for (const {what, host, image} of entries) {
    const {arch, native} = parseImage(image)
    if (!native || NEEDS_QEMU.has(image)) continue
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
