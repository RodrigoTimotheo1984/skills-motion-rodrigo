#!/usr/bin/env bash
# Script de setup do ambiente do Codex na nuvem (chatgpt.com/codex > Environments > Setup script).
# Roda uma vez, com internet, antes de o agente começar. Instala ffmpeg, as bibliotecas que o Chrome do
# Remotion precisa no Linux, as dependências do motor e o próprio Chrome headless.
set -e
SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO="sudo"

$SUDO apt-get update -y
$SUDO apt-get install -y --no-install-recommends ffmpeg fonts-noto-color-emoji \
  libnss3 libdbus-1-3 libatk1.0-0 libgbm1 libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 \
  libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2
# o nome do pacote de áudio mudou no Ubuntu 24.04
$SUDO apt-get install -y libasound2t64 || $SUDO apt-get install -y libasound2 || true

npm install
npx remotion browser ensure

ffmpeg -version | head -1
node -v
echo "Ambiente pronto. Teste: npm run exemplo"
