# bash scripts/final.sh frames_dir fps out.mp4 [draft]   draft = quick encode; otherwise a clean 1080p file sized for posting
set -e; A="acompressor=threshold=-20dB:ratio=2.5:attack=3:release=80,volume=5dB,alimiter=limit=0.75:level=disabled"
if [ "$4" = draft ]; then V="-c:v libx264 -preset veryfast -crf 21"; else V="-c:v libx264 -preset medium -crf 20 -maxrate 24M -bufsize 48M -profile:v high"; fi
ffmpeg -y -v error -framerate $2 -i "$1/f%05d.jpg" -i audio/film_raw.wav -af "$A" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" $V -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$3"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$3"; ffmpeg -hide_banner -i "$3" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E " I: |Peak:" | tail -2
