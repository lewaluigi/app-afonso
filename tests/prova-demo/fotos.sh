#!/bin/bash
# cópias pequenas das capturas no registo da corrida, para quem não consegue descarregar artefactos
for f in "$1"/*.png; do n=$(basename "$f" .png); convert "$f" -resize 440x -quality 62 jpg:- | base64 -w 6000 | awk -v n="$n" '{print "FOTO " n " " NR " " $0}'; done
