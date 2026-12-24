# cok.sh cikti 'eylem' w h oyuncak...
out=$1; ey=$2; w=$3; h=$4; shift 4; r=()
for t in "$@"; do n=/tmp/c_$(echo $t | tr './:' '___').jpg; echo "== $t"; timeout 150 python3 test/gor.py "$t" "$n" "$ey" $w $h 2>&1 | tail -4; [ -f $n ] && r+=($n); done
python3 - "$out" "${r[@]}" <<'P'
import sys
from PIL import Image
a=[Image.open(x) for x in sys.argv[2:]];w=max(i.width for i in a);s=Image.new('RGB',(w,sum(i.height for i in a)));y=0
for i in a: s.paste(i,(0,y));y+=i.height
k=min(1,2000/max(s.size));s.resize((int(s.width*k),int(s.height*k))).save(sys.argv[1],quality=88)
P
