#!/bin/bash
# One recording for the game: evened out so that soft places are heard over the engine, then a row of opus pieces of 24 s that overlap by 0.04 s (src/songs.js).
#   tools/score.sh <name> <file> [from] [to] [another file that follows]
set -e; name=$1; in=$2; from=${3:-0}; to=${4:-9999}; more=$5; T=$(mktemp -d); out="$(cd "$(dirname "$0")/.." && pwd)/public/songs/$name.ogg"
trim="silenceremove=start_periods=1:start_threshold=-62dB"; loud() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | grep -E "^ +(I|LRA):" | tail -2 | awk '{print $2}' | tr '\n' ' '; }
ffmpeg -v error -ss "$from" -to "$to" -i "$in" -af "$trim" -ar 48000 -ac 2 $T/one.wav; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/one.wav)
ffmpeg -v error -i $T/one.wav -af "afade=t=in:d=0.03,afade=t=out:st=$(python3 -I -c "print(max(0,$D-1.4))"):d=1.4" $T/a.wav
[ -n "$more" ] && { ffmpeg -v error -i "$more" -af "$trim" -ar 48000 -ac 2 $T/two.wav; ffmpeg -v error -i $T/a.wav -i $T/two.wav -filter_complex "[0]apad=pad_dur=0.7[x];[x][1]concat=n=2:v=0:a=1" $T/b.wav; mv $T/b.wav $T/a.wav; }
read -r I R <<< "$(loud $T/a.wav)"; ffmpeg -v error -i $T/a.wav -af "volume=$(python3 -I -c "print(-20-($I))")dB,dynaudnorm=f=500:g=21:p=0.8:m=5:s=0" $T/c.wav
read -r J Q <<< "$(loud $T/c.wav)"; ffmpeg -v error -i $T/c.wav -af "volume=$(python3 -I -c "print(-16.5-($J))")dB,alimiter=limit=0.89:level=0" -ar 48000 -ac 2 $T/d.wav; read -r K P <<< "$(loud $T/d.wav)"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/d.wav); n=$(python3 -I -c "print(max(1,round($D/24)))")
for i in $(seq 0 $((n-1))); do L="-t 24.04"; [ $i = $((n-1)) ] && L=""; ffmpeg -v error -ss $((i*24)) -i $T/d.wav $L -map_metadata -1 -c:a libopus -b:a 56k $T/$(printf %02d $i).ogg; done
cat $T/??.ogg > "$out"; echo "$name $D s, $n pieces, $(stat -c %s "$out") bytes, loudness $I -> $K, range $R -> $P"; rm -r $T
