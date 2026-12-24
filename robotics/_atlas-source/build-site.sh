#!/bin/bash
# Збирає англійську версію для сайту: raisable-site/robotics/atlas. Запуск: bash build-site.sh
cd "$(dirname "$0")" && node --expose-internals src/site/build.js
