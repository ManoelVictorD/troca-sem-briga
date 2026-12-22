#!/usr/bin/env bash
# Verifica a atestação de proveniência de um artefato antes do uso,
# conferindo dono, repositório e workflow assinante (GitHub Docs,
# artifact attestations). Uso: scripts/verificar-atestacao.sh ARQUIVO
set -euo pipefail
if [ "$#" -ne 1 ]; then
  echo "uso: $0 ARQUIVO" >&2
  exit 2
fi
gh attestation verify "$1" \
  --repo ManoelVictorD/troca-sem-briga \
  --signer-workflow ManoelVictorD/troca-sem-briga/.github/workflows/release.yml
echo "atestação conferida: $1"
