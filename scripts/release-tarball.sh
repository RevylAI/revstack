#!/usr/bin/env bash
# Builds revstack-<version>.tar.gz and its .sha256 from the commit at HEAD, byte for byte the same on every run: `scripts/release-tarball.sh <version> [out-dir]`.
set -euo pipefail

version=${1:?usage: scripts/release-tarball.sh <version> [out-dir]}
out=${2:-dist}
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "version must look like 1.2.3, got $version" >&2; exit 1; }

root=$(git rev-parse --show-toplevel)
manifest=$(node -p "require('$root/plugin.json').version")
[[ $manifest == "$version" ]] || { echo "plugin.json says $manifest; bump it to $version before releasing" >&2; exit 1; }

name=revstack-$version.tar.gz
epoch=$(git -C "$root" log -1 --format=%ct HEAD)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT

git -C "$root" archive --format=tar HEAD LICENSE skills | tar -x -C "$stage"
printf '%s\n' "$version" > "$stage/VERSION"

mkdir -p "$out"
(cd "$stage" && find . -type f -printf '%P\n' | LC_ALL=C sort \
  | tar --create --format=gnu --no-recursion --files-from=- \
      --owner=0 --group=0 --numeric-owner --mtime="@$epoch" --mode='u+rw,go-w,a+rX') \
  | gzip -9n > "$out/$name"
(cd "$out" && sha256sum "$name" > "$name.sha256" && cat "$name.sha256")
