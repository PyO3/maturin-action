import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cargoPortableTarget} from '../src/cargo-portable.js'

test('glibc targets get the glibc version of the manylinux policy', () => {
  for (const [target, manylinux, spec] of [
    ['x86_64-unknown-linux-gnu', '2_17', 'x86_64-unknown-linux-gnu.2.17'],
    ['x86_64-unknown-linux-gnu', '2014', 'x86_64-unknown-linux-gnu.2.17'],
    ['i686-unknown-linux-gnu', '2010', 'i686-unknown-linux-gnu.2.12'],
    ['aarch64-unknown-linux-gnu', '2_28', 'aarch64-unknown-linux-gnu.2.28'],
    [
      'armv7-unknown-linux-gnueabihf',
      '2_17',
      'armv7-unknown-linux-gnueabihf.2.17'
    ],
    ['riscv64gc-unknown-linux-gnu', '2_31', 'riscv64gc-unknown-linux-gnu.2.31']
  ]) {
    assert.equal(cargoPortableTarget(target, manylinux), spec)
  }
})

test('other targets and policies keep the default baseline', () => {
  for (const [target, manylinux] of [
    ['x86_64-unknown-linux-gnu', ''],
    ['x86_64-unknown-linux-gnu', 'off'],
    ['x86_64-unknown-linux-gnu', 'pypi'],
    ['x86_64-unknown-linux-musl', 'musllinux_1_2'],
    ['x86_64-unknown-linux-musl', '2_17'],
    ['aarch64-apple-darwin', '2_17'],
    ['universal2-apple-darwin', '']
  ]) {
    assert.equal(cargoPortableTarget(target, manylinux), target)
  }
})
