#!/bin/bash
# Bir bölgenin bütün verisini baştan üretir:  ./hepsi.sh <bölge> <ham_klasör>
set -e; cd "$(dirname "$0")"; export BOLGE=$1; PY=${PYTHON:-python3}; mkdir -p "$2/$1" "../data/$1"
for a in 1_indir 2_arazi 3_yol 4_bina; do $PY $a.py "$2/$1" "../data/$1"; done
