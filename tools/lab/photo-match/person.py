import json,numpy as np,mediapipe as mp
from PIL import Image
from mediapipe.tasks import python as T
from mediapipe.tasks.python import vision as V
S=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=T.BaseOptions(model_asset_path=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../public/vision/selfie_multiclass_256x256.tflite'),output_confidence_masks=True,output_category_mask=False))
for d,ids in (('ring',[s['id'] for s in json.load(open('ring/shots.json'))]),('out',['friendArm','armOnlyR','mirror'])):
  for s in ids:
    im=np.array(Image.open(f'{d}/{s}.png'));k=[m.numpy_view().squeeze() for m in S.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=im)).confidence_masks]
    (1-k[0]).astype(np.float32).tofile(f'{d}/{s}.person');p=1-k[0]>.5;g=np.fromfile(f'{d}/{s}.id',np.int32).reshape(1280,960)>=0;g=g if s!='mirror' else g[:,::-1];print(s,'person outline overlap %.0f%%'%(100*(p&g).sum()/(p|g).sum()))
