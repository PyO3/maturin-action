import assert from 'node:assert/strict'
import * as path from 'node:path'
import {test} from 'node:test'
import {
  applyEnvJson,
  cargoPortableTarget,
  manylinuxPolicy,
  supportsEnvJson
} from '../src/cargo-portable.js'

test('the lowest manylinux policy in the args', () => {
  for (const [args, policy] of [
    [['--release', '--manylinux', '2_17'], '2_17'],
    [['--manylinux', 'manylinux2014'], '2_17'],
    [['--manylinux', '2010'], '2_12'],
    [['--manylinux=manylinux_2_28'], '2_28'],
    [['--compatibility', 'manylinux_2_28', '--out', 'dist'], '2_28'],
    [['--compatibility', 'pypi', 'manylinux_2_28'], '2_28'],
    [['--compatibility=pypi', '--compatibility', 'manylinux_2_34'], '2_34'],
    [['--manylinux', '2_28', '--compatibility', 'manylinux_2_17'], '2_17'],
    [['--compatibility', 'manylinux_2_31', 'manylinux_2_28'], '2_28']
  ] as const) {
    assert.equal(manylinuxPolicy([...args]), policy, args.join(' '))
  }
})

test('args without a manylinux policy', () => {
  for (const args of [
    [],
    ['--release'],
    ['--manylinux', 'auto'],
    ['--manylinux', 'off'],
    ['--compatibility', 'pypi'],
    ['--compatibility', 'musllinux_1_2'],
    ['--compatibility', '--release', '2_17']
  ]) {
    assert.equal(manylinuxPolicy(args), '', args.join(' '))
  }
})

test('glibc targets get the glibc version of the manylinux policy', () => {
  for (const [target, policy, spec] of [
    ['x86_64-unknown-linux-gnu', '2_17', 'x86_64-unknown-linux-gnu.2.17'],
    ['i686-unknown-linux-gnu', '2_12', 'i686-unknown-linux-gnu.2.12'],
    ['aarch64-unknown-linux-gnu', '2_28', 'aarch64-unknown-linux-gnu.2.28'],
    [
      'armv7-unknown-linux-gnueabihf',
      '2_17',
      'armv7-unknown-linux-gnueabihf.2.17'
    ],
    ['riscv64gc-unknown-linux-gnu', '2_31', 'riscv64gc-unknown-linux-gnu.2.31']
  ]) {
    assert.equal(cargoPortableTarget(target, policy), spec)
  }
})

test('other targets and no policy keep the default baseline', () => {
  for (const [target, policy] of [
    ['x86_64-unknown-linux-gnu', ''],
    ['x86_64-unknown-linux-musl', '2_17'],
    ['aarch64-apple-darwin', '2_17'],
    ['universal2-apple-darwin', '']
  ]) {
    assert.equal(cargoPortableTarget(target, policy), target)
  }
})

test('cargo portable env prints JSON from 0.9.1', () => {
  for (const [version, json] of [
    ['0.8.0', false],
    ['0.9.0', false],
    ['0.9.1', true],
    ['0.9.10', true],
    ['0.10.0', true],
    ['1.0.0', true]
  ] as const) {
    assert.equal(supportsEnvJson(version), json, version)
  }
})

test('the JSON environment goes around the existing PATH', () => {
  const env: Record<string, string> = {PATH: '/usr/bin', CC: 'gcc'}
  applyEnvJson(
    JSON.stringify({
      env: {CC: 'clang', SDKROOT: '/sdk'},
      path_prepend: ['/a', '/b'],
      path_append: ['/c']
    }),
    env
  )
  assert.deepEqual(env, {
    PATH: ['/a', '/b', '/usr/bin', '/c'].join(path.delimiter),
    CC: 'clang',
    SDKROOT: '/sdk'
  })
})
