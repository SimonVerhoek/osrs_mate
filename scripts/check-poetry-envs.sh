#!/bin/bash

set -e

for dir in services/*; do
  if [ -f "$dir/pyproject.toml" ]; then
    echo "Running poetry check in $dir"
    poetry check --directory "$dir" --lock --strict
  else
    echo "Skipping $dir: no poetry environment found"
  fi
done
