#!/usr/bin/env bash
# Script de setup do ambiente do Codex na nuvem (chatgpt.com/codex > Environments > Setup script).
# Roda uma vez, com internet, antes de o agente começar. Instala ffmpeg, as bibliotecas que o Chrome do
# Remotion precisa no Linux, as dependências do motor e o próprio Chrome headless.
set -e
SUDO=""
if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null; then
  SUDO="sudo"
fi

$SUDO apt-get update -y
# No Ubuntu 24.04 estas quatro bibliotecas passaram a usar o sufixo t64.
pacotes_chrome=()
for pacote in libatk1.0-0 libatk-bridge2.0-0 libcups2 libasound2; do
  if apt-cache show "${pacote}t64" 2>/dev/null | grep -Fx "Package: ${pacote}t64" >/dev/null; then
    pacotes_chrome+=("${pacote}t64")
  else
    pacotes_chrome+=("$pacote")
  fi
done
$SUDO apt-get install -y --no-install-recommends ffmpeg ghostscript python3-pip fonts-noto-color-emoji \
  libnss3 libdbus-1-3 libgbm1 libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 \
  libxdamage1 libpango-1.0-0 libcairo2 "${pacotes_chrome[@]}"

npm install

# importador de material (psd, ai, pdf, heic, docx, link do Drive...) e scripts Python do motor
PIP_PKGS="pillow pymupdf psd-tools pillow-heif gdown yt-dlp"
python3 -m pip install -q $PIP_PKGS || python3 -m pip install -q --break-system-packages $PIP_PKGS
npx remotion browser ensure

ffmpeg -version
ffprobe -version
node -v
echo "Ambiente pronto. Teste: npm run exemplo"
