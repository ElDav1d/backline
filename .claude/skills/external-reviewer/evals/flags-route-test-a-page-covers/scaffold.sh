#!/usr/bin/env bash
# Prepara el directorio de trabajo de un caso: una copia de solo lectura del repositorio público.
# Corre fuera del sandbox, sin credenciales, solo con --scaffold (run.sh lo pasa).
set -eu
git clone --quiet --depth 1 https://github.com/ElDav1d/backline.git .
