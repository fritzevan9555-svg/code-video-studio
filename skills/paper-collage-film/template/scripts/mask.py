"""Cut a subject out. Needs: pip install rembg onnxruntime
  python scripts/mask.py raw/hero.jpg raw/hero_mask.png        white-on-black mask
  python scripts/mask.py raw/man.jpg raw/man.png cut            transparent PNG for collage.cutout()
The first run downloads the birefnet-general-lite model (about 200 MB) to ~/.u2net."""
import sys
from PIL import Image
from rembg import new_session,remove
im=Image.open(sys.argv[1]).convert('RGB');s=new_session('birefnet-general-lite');r=remove(im,session=s,only_mask=len(sys.argv)<4);r.save(sys.argv[2]);print(sys.argv[2],r.size)
