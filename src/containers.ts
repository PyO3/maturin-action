/**
 * Default Docker images, keyed by host arch, then Rust target, then the
 * `manylinux` input with any leading `manylinux`/`manylinux_` stripped
 * (e.g. `2_28`, `2014`, `musllinux_1_2`), plus `auto`.
 */

export const DEFAULT_TARGET: Record<string, string> = {
  x64: 'x86_64-unknown-linux-gnu',
  arm64: 'aarch64-unknown-linux-gnu',
  riscv64: 'riscv64gc-unknown-linux-gnu'
}

export const DEFAULT_CONTAINERS: Record<
  string,
  Record<string, Record<string, string>>
> = {
  x64: {
    'x86_64-unknown-linux-gnu': {
      auto: 'quay.io/pypa/manylinux2014_x86_64:latest',
      '2010': 'quay.io/pypa/manylinux2010_x86_64:latest',
      '2_12': 'quay.io/pypa/manylinux2010_x86_64:latest',
      '2014': 'quay.io/pypa/manylinux2014_x86_64:latest',
      '2_17': 'quay.io/pypa/manylinux2014_x86_64:latest',
      '2_24': 'quay.io/pypa/manylinux_2_24_x86_64:latest',
      '2_28': 'quay.io/pypa/manylinux_2_28_x86_64:latest',
      '2_34': 'quay.io/pypa/manylinux_2_34_x86_64:latest'
    },
    'x86_64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl'
    },
    'i686-unknown-linux-gnu': {
      auto: 'quay.io/pypa/manylinux2014_i686:latest',
      '2010': 'quay.io/pypa/manylinux2010_i686:latest',
      '2_12': 'quay.io/pypa/manylinux2010_i686:latest',
      '2014': 'quay.io/pypa/manylinux2014_i686:latest',
      '2_17': 'quay.io/pypa/manylinux2014_i686:latest',
      '2_24': 'quay.io/pypa/manylinux_2_24_i686:latest',
      '2_28': 'quay.io/pypa/manylinux_2_28_i686:latest',
      '2_34': 'quay.io/pypa/manylinux_2_34_i686:latest'
    },
    'i686-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl'
    },
    'aarch64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:aarch64',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:aarch64',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:aarch64',
      '2_24': 'messense/manylinux_2_24-cross:aarch64',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:aarch64'
    },
    'aarch64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl'
    },
    'arm-unknown-linux-musleabihf': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf'
    },
    'armv7-unknown-linux-gnueabihf': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2_24': 'messense/manylinux_2_24-cross:armv7',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:armv7'
    },
    'armv7-unknown-linux-musleabihf': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf'
    },
    'powerpc64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:ppc64',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64'
    },
    'powerpc64le-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2_24': 'messense/manylinux_2_24-cross:ppc64le',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:ppc64le'
    },
    'powerpc64le-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl'
    },
    's390x-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2_24': 'messense/manylinux_2_24-cross:s390x',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:s390x'
    },
    'riscv64gc-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux_2_31-cross:riscv64',
      '2_31': 'ghcr.io/rust-cross/manylinux_2_31-cross:riscv64',
      '2_39': 'quay.io/pypa/manylinux_2_39_riscv64:latest'
    },
    'riscv64gc-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl'
    },
    'loongarch64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux_2_36-cross:loongarch64',
      '2_36': 'ghcr.io/rust-cross/manylinux_2_36-cross:loongarch64'
    },
    'loongarch64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:loongarch64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:loongarch64-musl'
    }
  },
  arm64: {
    'x86_64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:x86_64',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:x86_64',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:x86_64',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:x86_64'
    },
    'x86_64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:x86_64-musl'
    },
    'i686-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:i686',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:i686',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:i686'
    },
    'i686-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:i686-musl'
    },
    'aarch64-unknown-linux-gnu': {
      auto: 'quay.io/pypa/manylinux2014_aarch64:latest',
      '2014': 'quay.io/pypa/manylinux2014_aarch64:latest',
      '2_17': 'quay.io/pypa/manylinux2014_aarch64:latest',
      '2_28': 'quay.io/pypa/manylinux_2_28_aarch64:latest',
      '2_34': 'quay.io/pypa/manylinux_2_34_aarch64:latest'
    },
    'aarch64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:aarch64-musl'
    },
    'arm-unknown-linux-musleabihf': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf'
    },
    'armv7-unknown-linux-gnueabihf': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:armv7',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:armv7'
    },
    'armv7-unknown-linux-musleabihf': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf'
    },
    'powerpc64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:ppc64',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64'
    },
    'powerpc64le-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:ppc64le',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:ppc64le'
    },
    'powerpc64le-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl'
    },
    's390x-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2014': 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2_17': 'ghcr.io/rust-cross/manylinux2014-cross:s390x',
      '2_28': 'ghcr.io/rust-cross/manylinux_2_28-cross:s390x'
    },
    'riscv64gc-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux_2_31-cross:riscv64',
      '2_31': 'ghcr.io/rust-cross/manylinux_2_31-cross:riscv64',
      '2_39': 'quay.io/pypa/manylinux_2_39_riscv64:latest'
    },
    'riscv64gc-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl',
      musllinux_1_1: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl'
    },
    'loongarch64-unknown-linux-gnu': {
      auto: 'ghcr.io/rust-cross/manylinux_2_36-cross:loongarch64',
      '2_36': 'ghcr.io/rust-cross/manylinux_2_36-cross:loongarch64'
    },
    'loongarch64-unknown-linux-musl': {
      auto: 'ghcr.io/rust-cross/rust-musl-cross:loongarch64-musl',
      musllinux_1_2: 'ghcr.io/rust-cross/rust-musl-cross:loongarch64-musl'
    }
  },
  riscv64: {
    'riscv64gc-unknown-linux-gnu': {
      auto: 'quay.io/pypa/manylinux_2_39_riscv64:latest',
      '2_39': 'quay.io/pypa/manylinux_2_39_riscv64:latest'
    },
    'riscv64gc-unknown-linux-musl': {
      auto: 'quay.io/pypa/musllinux_1_2_riscv64:latest',
      musllinux_1_2: 'quay.io/pypa/musllinux_1_2_riscv64:latest'
    }
  }
}

/**
 * Default image for a `manylinux` key on a host arch, or undefined.
 * An empty target means the host's default target.
 */
export function defaultImage(
  arch: string,
  target: string,
  key: string
): string | undefined {
  return DEFAULT_CONTAINERS[arch]?.[target || DEFAULT_TARGET[arch]]?.[key]
}
