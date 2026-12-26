# maturin-action

[![GitHub Actions](https://github.com/PyO3/maturin-action/actions/workflows/test.yml/badge.svg)](https://github.com/PyO3/maturin-action/actions?query=workflow%3ATest)

GitHub Action to install and run a custom [maturin](https://github.com/PyO3/maturin) command with built-in support for cross compilation.

## Usage

```yaml
- uses: PyO3/maturin-action@v1
  with:
    command: build
    args: --release
```

Enable a compiler cache with `cache: sccache` or `cache: kache` (or the equivalent `sccache: true` / `kache: true` booleans). Only one cache can be enabled. kache is installed from GitHub Releases and its store is persisted with GitHub Actions cache on the runner, including manylinux Docker builds.

**To generate a GitHub Actions workflow for your project, try the `maturin generate-ci github` command.**

```bash
mkdir -p .github/workflows
maturin generate-ci github > .github/workflows/CI.yml
```

### Examples

If you want to build and publish a Python extension module for common Python versions, operating systems, and CPU architectures,
take a look at the following examples:

* [messense/crfs-rs](https://github.com/messense/crfs-rs/blob/main/.github/workflows/Python.yml): PyO3 abi3 wheel example
* [messense/rjmespath-rs](https://github.com/messense/rjmespath-py/blob/main/.github/workflows/CI.yml): PyO3 abi3 wheel with Rust nightly toolchain example
* [astral-sh/uv](https://github.com/astral-sh/uv/blob/main/.github/workflows/build-release-binaries.yml): Hardened binary publishing example
* [milesgranger/pyrus-cramjam](https://github.com/milesgranger/pyrus-cramjam/blob/master/.github/workflows/CI.yml): PyO3 non-abi3 wheel example
* [messense/auditwheel-symbols](https://github.com/messense/auditwheel-symbols/blob/master/.github/workflows/CI.yml): `bin` binding example using MUSL libc
* [adriangb/graphlib2](https://github.com/adriangb/graphlib2/blob/main/.github/workflows/python.yaml): PyO3 abi3 wheel
* [pydantic/pydantic-core](https://github.com/pydantic/pydantic/blob/main/.github/workflows/ci.yml): PyO3 non-abi3 wheel with PyPy support example
* [messense/py-dissimilar](https://github.com/messense/py-dissimilar/blob/main/.github/workflows/CI.yml): PyO3 non-abi3 wheel with PyPy support example

## Inputs

| Name                | Required | Description                                                                                                        | Type    | Default                                                                                                                            |
| ------------------- | :------: | ------------------------------------------------------------------------------------------------------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| command             |    No    | `maturin` command to run                                                                                           | string  | `build`                                                                                                                            |
| args                |    No    | Arguments to pass to `maturin` subcommand                                                                          | string  |                                                                                                                                    |
| maturin-version     |    No    | The version of `maturin` to use. Must match a [tagged release]                                                     | string  | `latest`                                                                                                                           |
| manylinux           |    No    | Version to build Linux wheels for, like `2_28`, or `auto`: see [below](#manylinux-docker-container)                | string  | Defaults to `auto` for the `publish` command                                                                                       |
| target              |    No    | The `--target` option for Cargo                                                                                    | string  |                                                                                                                                    |
| container           |    No    | manylinux docker container image name                                                                              | string  | Default depends on `target` and `manylinux` options, Set to `off` to disable manylinux docker build and build on the host instead. |
| docker-options      |    No    | Additional Docker run options, for passing environment variables and etc.                                          | string  |
| rust-toolchain      |    No    | Rust toolchain name.                                                                                               | string  | Defaults to `stable` for Docker build. To use the latest available version for the host build, the user must specify this in the CI config or repo config. |
| rustup-components   |    No    | Rustup components                                                                                                  | string  | Defaults to empty                                                                                                                  |
| working-directory   |    No    | The working directory to run the command in                                                                        | string  | Defaults to the root of the repository                                                                                             |
| cache               |    No    | Compiler cache: `none`, `sccache`, or `kache`. When unset, the `sccache` / `kache` booleans still apply            | string  |                                                                                                                                    |
| sccache             |    No    | Enable sccache for faster builds. Equivalent to `cache: sccache`                                                   | boolean | Defaults to `false`                                                                                                                |
| kache               |    No    | Enable [kache](https://github.com/kunobi-ninja/kache) for faster builds. Equivalent to `cache: kache`              | boolean | Defaults to `false`                                                                                                                |
| kache-version       |    No    | kache release to install when kache is enabled, like `v0.19.0`. Defaults to the latest GitHub release              | string  |                                                                                                                                    |
| before-script-linux |    No    | Script to run before the maturin command on Linux                                                                  | string  |                                                                                                                                    |
| cargo-portable      |    No    | Build with the C compiler and linker of [cargo-portable](#cargo-portable): `true` or a version like `0.9.1`        | string  | Defaults to `false`                                                                                                                |


## `manylinux` Docker container

On a Linux runner, `manylinux` decides where a wheel for a Linux target is built and how old a system it can be
installed on:

| `manylinux`          | Build                                                                                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `2_17`, `2_28`, etc. | In a container for that glibc version. The wheel installs on systems with this glibc or a newer one.                                                                                                     |
| `musllinux_1_2`      | The same for musl targets, used by Alpine Linux.                                                                                                                                                         |
| `auto`               | In the container in **bold** below. maturin tags a glibc wheel with the oldest version it's compatible with.                                                                                             |
| `off`                | On the runner itself. The wheel gets a plain `linux` tag, which PyPI rejects for most architectures.                                                                                                     |
| not set              | `auto` for the `publish` command, and on x86_64 runners when `target` is a Linux target other than x86_64 or i686. Otherwise on the runner itself, so the wheel may need a glibc as new as the runner's. |

`2014` is the old name of `2_17`, and `2010` of `2_12` ([PEP 600](https://peps.python.org/pep-0600/)), so `2014`,
`manylinux2014`, `2_17` and `manylinux_2_17` all mean the same. If you're not sure which version to pick, start with the
oldest one listed for your target and move to a newer one only when something doesn't build.

These targets have default containers. The version `auto` uses is in **bold**, an empty cell means the wheel is built on
the runner, and ✅ means PyPI accepts wheels for the target.

| Target                           | PyPI | x86_64 runner              | aarch64 runner       | riscv64 runner    |
| -------------------------------- | ---- | -------------------------- | -------------------- | ----------------- |
| `aarch64-unknown-linux-gnu`      | ✅    | **2_17**, 2_24, 2_28       | **2_17**, 2_28, 2_34 |                   |
| `armv7-unknown-linux-gnueabihf`  | ✅    | **2_17**, 2_24, 2_28       | **2_17**, 2_28       |                   |
| `i686-unknown-linux-gnu`         | ✅    | **2_17**, 2_24, 2_28, 2_34 | **2_17**             |                   |
| `loongarch64-unknown-linux-gnu`  | ❌    | **2_36**                   | **2_36**             |                   |
| `powerpc64-unknown-linux-gnu`    | ✅    | **2_17**                   | **2_17**             |                   |
| `powerpc64le-unknown-linux-gnu`  | ✅    | **2_17**, 2_24, 2_28       | **2_17**, 2_28       |                   |
| `riscv64gc-unknown-linux-gnu`    | ✅    | **2_31**, 2_39             | **2_31**, 2_39       | **2_39**          |
| `s390x-unknown-linux-gnu`        | ✅    | **2_17**, 2_24, 2_28       | **2_17**, 2_28       |                   |
| `x86_64-unknown-linux-gnu`       | ✅    | **2_17**, 2_24, 2_28, 2_34 | **2_17**, 2_28       |                   |
| `aarch64-unknown-linux-musl`     | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `arm-unknown-linux-musleabi`     | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `arm-unknown-linux-musleabihf`   | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `armv5te-unknown-linux-musleabi` | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `armv7-unknown-linux-musleabi`   | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `armv7-unknown-linux-musleabihf` | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `i586-unknown-linux-musl`        | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `i686-unknown-linux-musl`        | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `loongarch64-unknown-linux-musl` | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `powerpc64-unknown-linux-musl`   | ❌    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `powerpc64le-unknown-linux-musl` | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |
| `riscv64gc-unknown-linux-musl`   | ✅    | **musllinux_1_2**          | **musllinux_1_2**    | **musllinux_1_2** |
| `x86_64-unknown-linux-musl`      | ✅    | **musllinux_1_2**          | **musllinux_1_2**    |                   |

`target` also takes short names like `x86_64`, `aarch64` or `armv7`. They mean the glibc target, or the musl one when
`manylinux` is a `musllinux` version.

`musllinux_1_1` uses the same containers as `musllinux_1_2` and only changes the wheel's tag. The full list below shows
which targets have it.

The `2_24` images are no longer updated, so prefer `2_17` or `2_28`. For x86_64 and i686 they also need an explicit
interpreter, like `-i python3.10` in `args`.

You can still build wheels for the targets marked ❌ and host them outside PyPI:

* `arm-*`, `armv5te-*` and `powerpc64-unknown-linux-musl` have no `musllinux` tag, so the build fails unless you add
  `--compatibility linux` to `args` for a plain `linux` tag. PyPI does accept `linux_armv6l`, the one `arm-*` wheels get,
  but it doesn't say which libc the wheel needs, so use it there only for statically linked executables.
* `armv7-unknown-linux-musleabi` wheels get the same tag as `armv7-unknown-linux-musleabihf` ones, but use the soft-float
  ABI, so don't upload extension modules built for it.
* `loongarch64-*` wheels have proper tags, but PyPI [doesn't accept them yet](https://github.com/pypi/warehouse/issues/21019).

<details>
<summary>All default container images</summary>

None of these images needs QEMU: the `pypa` ones build natively, and the `rust-cross` and `messense` ones cross-compile. The
`2010` images are too old for rustup, which needs glibc 2.17, so builds in them fail.

| Target                           | Runner          | `manylinux`                        | Default container                                   |
| -------------------------------- | --------------- | ---------------------------------- | --------------------------------------------------- |
| `aarch64-unknown-linux-gnu`      | x86_64          | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:aarch64      |
| `aarch64-unknown-linux-gnu`      | x86_64          | 2_24                               | messense/manylinux_2_24-cross:aarch64               |
| `aarch64-unknown-linux-gnu`      | x86_64          | 2_28                               | ghcr.io/rust-cross/manylinux_2_28-cross:aarch64     |
| `aarch64-unknown-linux-gnu`      | aarch64         | auto, 2014, 2_17                   | quay.io/pypa/manylinux2014_aarch64:latest           |
| `aarch64-unknown-linux-gnu`      | aarch64         | 2_28                               | quay.io/pypa/manylinux_2_28_aarch64:latest          |
| `aarch64-unknown-linux-gnu`      | aarch64         | 2_34                               | quay.io/pypa/manylinux_2_34_aarch64:latest          |
| `aarch64-unknown-linux-musl`     | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:aarch64-musl     |
| `arm-unknown-linux-musleabi`     | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:arm-musleabi     |
| `arm-unknown-linux-musleabihf`   | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:arm-musleabihf   |
| `armv5te-unknown-linux-musleabi` | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:armv5te-musleabi |
| `armv7-unknown-linux-gnueabihf`  | x86_64, aarch64 | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:armv7        |
| `armv7-unknown-linux-gnueabihf`  | x86_64          | 2_24                               | messense/manylinux_2_24-cross:armv7                 |
| `armv7-unknown-linux-gnueabihf`  | x86_64, aarch64 | 2_28                               | ghcr.io/rust-cross/manylinux_2_28-cross:armv7       |
| `armv7-unknown-linux-musleabi`   | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:armv7-musleabi   |
| `armv7-unknown-linux-musleabihf` | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:armv7-musleabihf |
| `i586-unknown-linux-musl`        | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:i586-musl        |
| `i686-unknown-linux-gnu`         | x86_64          | auto, 2014, 2_17                   | quay.io/pypa/manylinux2014_i686:latest              |
| `i686-unknown-linux-gnu`         | x86_64          | 2010, 2_12                         | quay.io/pypa/manylinux2010_i686:latest              |
| `i686-unknown-linux-gnu`         | x86_64          | 2_24                               | quay.io/pypa/manylinux_2_24_i686:latest             |
| `i686-unknown-linux-gnu`         | x86_64          | 2_28                               | quay.io/pypa/manylinux_2_28_i686:latest             |
| `i686-unknown-linux-gnu`         | x86_64          | 2_34                               | quay.io/pypa/manylinux_2_34_i686:latest             |
| `i686-unknown-linux-gnu`         | aarch64         | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:i686         |
| `i686-unknown-linux-musl`        | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:i686-musl        |
| `loongarch64-unknown-linux-gnu`  | x86_64, aarch64 | auto, 2_36                         | ghcr.io/rust-cross/manylinux_2_36-cross:loongarch64 |
| `loongarch64-unknown-linux-musl` | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:loongarch64-musl |
| `powerpc64-unknown-linux-gnu`    | x86_64, aarch64 | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:ppc64        |
| `powerpc64-unknown-linux-musl`   | x86_64, aarch64 | auto, musllinux_1_2                | ghcr.io/rust-cross/rust-musl-cross:powerpc64-musl   |
| `powerpc64le-unknown-linux-gnu`  | x86_64, aarch64 | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:ppc64le      |
| `powerpc64le-unknown-linux-gnu`  | x86_64          | 2_24                               | messense/manylinux_2_24-cross:ppc64le               |
| `powerpc64le-unknown-linux-gnu`  | x86_64, aarch64 | 2_28                               | ghcr.io/rust-cross/manylinux_2_28-cross:ppc64le     |
| `powerpc64le-unknown-linux-musl` | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:powerpc64le-musl |
| `riscv64gc-unknown-linux-gnu`    | x86_64, aarch64 | auto, 2_31                         | ghcr.io/rust-cross/manylinux_2_31-cross:riscv64     |
| `riscv64gc-unknown-linux-gnu`    | x86_64, aarch64 | 2_39                               | ghcr.io/rust-cross/manylinux_2_39-cross:riscv64     |
| `riscv64gc-unknown-linux-gnu`    | riscv64         | auto, 2_39                         | quay.io/pypa/manylinux_2_39_riscv64:latest          |
| `riscv64gc-unknown-linux-musl`   | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:riscv64gc-musl   |
| `riscv64gc-unknown-linux-musl`   | riscv64         | auto, musllinux_1_2                | quay.io/pypa/musllinux_1_2_riscv64:latest           |
| `s390x-unknown-linux-gnu`        | x86_64, aarch64 | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:s390x        |
| `s390x-unknown-linux-gnu`        | x86_64          | 2_24                               | messense/manylinux_2_24-cross:s390x                 |
| `s390x-unknown-linux-gnu`        | x86_64, aarch64 | 2_28                               | ghcr.io/rust-cross/manylinux_2_28-cross:s390x       |
| `x86_64-unknown-linux-gnu`       | x86_64          | auto, 2014, 2_17                   | quay.io/pypa/manylinux2014_x86_64:latest            |
| `x86_64-unknown-linux-gnu`       | x86_64          | 2010, 2_12                         | quay.io/pypa/manylinux2010_x86_64:latest            |
| `x86_64-unknown-linux-gnu`       | x86_64          | 2_24                               | quay.io/pypa/manylinux_2_24_x86_64:latest           |
| `x86_64-unknown-linux-gnu`       | x86_64          | 2_28                               | quay.io/pypa/manylinux_2_28_x86_64:latest           |
| `x86_64-unknown-linux-gnu`       | x86_64          | 2_34                               | quay.io/pypa/manylinux_2_34_x86_64:latest           |
| `x86_64-unknown-linux-gnu`       | aarch64         | auto, 2014, 2_17                   | ghcr.io/rust-cross/manylinux2014-cross:x86_64       |
| `x86_64-unknown-linux-gnu`       | aarch64         | 2_28                               | ghcr.io/rust-cross/manylinux_2_28-cross:x86_64      |
| `x86_64-unknown-linux-musl`      | x86_64, aarch64 | auto, musllinux_1_1, musllinux_1_2 | ghcr.io/rust-cross/rust-musl-cross:x86_64-musl      |

</details>

To use another image, set the `container` input. A Linux target or `manylinux` version without a default
container builds on the runner itself, as with `container: off`, so the runner needs a C compiler and linker for the
target, for example through maturin's `--zig`. Targets for other platforms (macOS, Windows, and Android with the NDK in
`ANDROID_NDK_ROOT`) always build on the runner.

If you wish to use an official manylinux image for a different architecture from the runner, you will need to
set up QEMU before using this action, for example

```yaml
- name: Setup QEMU
  uses: docker/setup-qemu-action@v3
- uses: PyO3/maturin-action@v1
  with:
    command: build
    args: --release
```

Note that the `actions/setup-python` action won't affect manylinux build since it's containerized,
so if you want to build for certain Python version for Linux, use `-i pythonX.Y` in the `args` option in
`PyO3/maturin-action` instead, for example

```yaml
- uses: PyO3/maturin-action@v1
  with:
    args: --release -i python3.10
```

To build for every available interpreter at once — including the free-threaded builds — use
`--find-interpreter`; see [Free-threaded CPython](#free-threaded-cpython) below.

## cargo-portable

With `cargo-portable: true`, or a version like `cargo-portable: 0.9.1`, the build gets its C compiler and linker from
[cargo-portable](https://github.com/messense/cargo-portable): Clang, rust-lld and libc stubs for the target. The action
installs cargo-portable, checks its build provenance attestation with `gh` (or only the release checksum where `gh`
isn't installed) and runs `cargo portable env` before maturin, in the manylinux container or on the host. In the
container it runs after `before-script-linux`, so the script can export `CLANG` or other cargo-portable variables.

For glibc targets the `manylinux` version selects the glibc stubs, so `manylinux: 2_17` links against glibc 2.17 in a
newer container or on the runner itself. A policy passed in `args` with `--compatibility` (or `--manylinux`) works the
same way, and with several the lowest one wins. Other values, like `auto`, keep cargo-portable's default for the target.
The variables cargo-portable sets are scoped to the target, and the ones you set, like `CFLAGS_<target>`, still reach
the build.

```yaml
- uses: PyO3/maturin-action@v1
  with:
    target: aarch64-unknown-linux-gnu
    manylinux: 2_17
    container: off
    cargo-portable: true
    args: --release
```

cargo-portable also builds macOS wheels on Linux runners, `universal2-apple-darwin` included, with its own macOS SDK
stubs in place of Xcode. It builds both universal2 slices for one deployment target, macOS 11.0 unless
`MACOSX_DEPLOYMENT_TARGET` names a newer one, so a `macos-deployment-target` below 11.0 for x86_64 in `pyproject.toml`
doesn't apply there; maturin 1.16 and older still put it in the wheel tag
([PyO3/maturin#3428](https://github.com/PyO3/maturin/pull/3428)).

cargo-portable runs on Linux and macOS runners, and Docker builds need a glibc-based image of the runner's architecture.
It bundles Clang on x86_64 and aarch64 runners. In Docker builds its cache lives in the container, so the sysroots are
prepared again on every run; to keep them, set `CARGO_PORTABLE_CACHE_DIR` to a directory under the workspace, which the
action forwards like other `CARGO_` variables, and cache that directory. Since cargo-portable and `--zig` both provide
the C compiler and linker, the action fails when both are enabled.

## Free-threaded CPython

[maturin](https://github.com/PyO3/maturin) builds wheels for the free-threaded ("no-GIL") CPython
builds automatically when you pass `--find-interpreter` and a free-threaded interpreter is
available. Free-threaded interpreters carry a `t` suffix (`python3.14t`, `python3.15t`, …); maturin
discovers the officially supported ones (CPython 3.14 and newer) the same way it discovers the
regular builds — the experimental 3.13t is not discovered automatically. Discovery needs a
reasonably recent maturin, which the action installs by default.

### Linux (manylinux)

No configuration needed — the default manylinux containers ship the free-threaded interpreters, and
the action puts every interpreter under `/opt/python` on `PATH`, so `--find-interpreter` finds them:

```yaml
- uses: PyO3/maturin-action@v1
  with:
    command: build
    args: --release --find-interpreter
```

### macOS, Windows, and non-manylinux Linux (`manylinux: off`)

These run on the host, so the interpreters come from your own `actions/setup-python` step. Install
the free-threaded build alongside the regular one:

```yaml
- uses: actions/setup-python@v6
  with:
    python-version: |
      3.14
      3.14t
- uses: PyO3/maturin-action@v1
  with:
    command: build
    args: --release --find-interpreter
```

`setup-python` exposes the free-threaded build under its `t`-suffixed name (`python3.14t`, or
`python3.14t.exe` on Windows), which is what `--find-interpreter` looks for.

### Windows: build the regular and free-threaded interpreters in separate jobs

On Windows, co-installing the regular and free-threaded interpreters of the same minor version in
one `setup-python` step can fail
([python/cpython#127294](https://github.com/python/cpython/issues/127294),
[#313](https://github.com/PyO3/maturin-action/issues/313)). Use a matrix with one interpreter per
job instead.

### Stable ABI (abi3 / abi3t)

The free-threaded build has its own stable ABI, **abi3t**
([PEP 803](https://peps.python.org/pep-0803/), added in CPython 3.15), distinct from the
GIL-enabled **abi3**. PyO3 exposes both as Cargo features, and projects can enable both when they
want stable ABI wheels by default:

```toml
pyo3 = { version = "0.29", features = ["abi3-py310", "abi3t-py315"] }
```

One maturin invocation selects at most one stable ABI family, so do not expect one
`--find-interpreter` build to emit both forward-compatible wheels. To publish a complete wheel set
for current non-EOL CPython releases, run separate maturin builds with different interpreters. The
same default Cargo features can be used for each build:

```yaml
- name: Build abi3 wheel
  uses: PyO3/maturin-action@v1
  with:
    args: --release -i python3.10

- name: Build CPython 3.14t wheel
  uses: PyO3/maturin-action@v1
  with:
    args: --release -i python3.14t

- name: Build abi3t wheel
  uses: PyO3/maturin-action@v1
  with:
    args: --release -i python3.15t
```

The `abi3-py310` wheel supports GIL-enabled CPython 3.10 and newer. The `abi3t-py315` wheel
supports CPython 3.15 and newer, both GIL-enabled and free-threaded. Free-threaded CPython 3.14
predates `abi3t`, so the `python3.14t` build produces the version-specific `cp314-cp314t` wheel.

If stable ABI support is behind a project feature, pass that feature to both builds.
If a project enables only `abi3` (no `abi3t`), `--find-interpreter` builds no free-threaded stable
ABI wheel; request a version-specific free-threaded wheel explicitly with, e.g., `-i python3.14t`.

## Hardening Release pipelines

We recommend the following steps for hardening release pipelines:
* When targeting PyPI, set `--compatibility pypi` to activate its pre-upload check
* Set an explicit `manylinux:` version for each target to prevent silent regressions
* Pin both maturin-action and maturin version, and use a service such as renovate to update them

```yaml
strategy:
  matrix:
    platform:
      - target: aarch64-unknown-linux-gnu
        arch: aarch64
        manylinux: 2_28
      - target: armv7-unknown-linux-gnueabihf
        arch: armv7
        manylinux: 2_17

steps:
  # [...]
  - name: "Build wheels"
    uses: PyO3/maturin-action@86b9d133d34bc1b40018696f782949dac11bd380 # v1.49.4
    with:
      maturin-version: v1.11.5
      target: ${{ matrix.platform.target }}
      manylinux: ${{ matrix.platform.manylinux }}
      args: --release --locked --compatibility pypi
```

An example renovate configuration

```json5
// Maturin version used in maturin-action
{
  customType: "regex",
  managerFilePatterns: ["/.github/workflows/.*\\.yml$/"],
  matchStrings: ["maturin-version: (?<currentValue>v\\d+\\.\\d+\\.\\d+)"],
  depNameTemplate: "maturin",
  packageNameTemplate: "PyO3/maturin",
  datasourceTemplate: "github-releases",
},
```

## Contributing

To build after code changes:

```bash
npm run all
```

## License

This work is released under the MIT license. A copy of the license is provided in the [LICENSE](./LICENSE) file.

[tagged release]: https://github.com/PyO3/maturin/releases
