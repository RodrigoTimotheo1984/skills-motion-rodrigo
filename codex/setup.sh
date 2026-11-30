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
  libxdamage1 libpango-1.0-0 libcairo2 libnss3-tools "${pacotes_chrome[@]}"

npm install

# importador de material (psd, ai, pdf, heic, docx, link do Drive...) e scripts Python do motor
PIP_PKGS="pillow numpy opencv-python-headless pymupdf psd-tools pillow-heif gdown yt-dlp"
python3 -m pip install -q $PIP_PKGS || python3 -m pip install -q --break-system-packages $PIP_PKGS
# Navegador do Remotion. Em rede filtrada remotion.media costuma estar bloqueado; nesse caso o render.mjs usa o
# Chrome que já vier na máquina (Playwright em /opt/pw-browsers ou ~/.cache/ms-playwright). Não para o setup.
if ! npx remotion browser ensure; then
  if ls /opt/pw-browsers/chromium_headless_shell* "$HOME"/.cache/ms-playwright/chromium_headless_shell-* >/dev/null 2>&1; then
    echo "AVISO: remotion.media inacessível; o render vai usar o Chrome do Playwright já instalado."
  else
    echo "AVISO: sem navegador para o Remotion. Libere remotion.media na rede ou instale um Chrome e defina MOTION_CHROME."
  fi
fi

# Certificados: o Chrome do Remotion vai direto à internet (--no-proxy-server) e, no Linux, só confia no banco NSS.
# Em rede com inspeção TLS (nuvem, empresa) as fontes do Google falham com ERR_CERT_AUTHORITY_INVALID. Copia as
# autoridades instaladas no sistema (/usr/local/share/ca-certificates) para o NSS do usuário. Não desliga verificação.
if command -v certutil >/dev/null && ls /usr/local/share/ca-certificates/*.crt >/dev/null 2>&1; then
  mkdir -p "$HOME/.pki/nssdb"
  [ -f "$HOME/.pki/nssdb/cert9.db" ] || certutil -N -d "sql:$HOME/.pki/nssdb" --empty-password
  for crt in /usr/local/share/ca-certificates/*.crt; do
    certutil -A -d "sql:$HOME/.pki/nssdb" -n "$(basename "$crt" .crt)" -t "C,," -i "$crt" || true
  done
fi

ffmpeg -version
ffprobe -version
node -v
echo "Ambiente pronto. Teste: npm run exemplo"
