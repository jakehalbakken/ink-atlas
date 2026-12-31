import json,sys,numpy as np,mediapipe as mp
from PIL import Image
from mediapipe.tasks import python as T
from mediapipe.tasks.python import vision as V
M=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../public/vision/'
o=V.PoseLandmarkerOptions(base_options=T.BaseOptions(model_asset_path=M+'pose_landmarker_full.task'),num_poses=1,output_segmentation_masks=True,min_pose_detection_confidence=.4)
D=V.PoseLandmarker.create_from_options(o)
SG=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=T.BaseOptions(model_asset_path=M+'selfie_multiclass_256x256.tflite'),output_confidence_masks=True,output_category_mask=False))
d=sys.argv[1] if len(sys.argv)>1 else 'out'
for s in json.load(open(d+'/shots.json')):
  a=np.fromfile(f"{d}/{s['id']}.rgba",np.uint8).reshape(1280,960,4)
  import io;b=io.BytesIO();Image.fromarray(a[...,:3]).save(b,'JPEG',quality=88);im=np.array(Image.open(b));Image.fromarray(im).save(f"{d}/{s['id']}.png")
  rg=np.dstack([im,np.full(im.shape[:2],255,np.uint8)]);rg.tofile(f"{d}/{s['id']}.jpg.rgba")
  r=D.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=im))
  if not r.pose_landmarks: print(s['id'],'NO PERSON');json.dump(None,open(f"{d}/{s['id']}.json",'w'));continue
  f=lambda L:[dict(x=p.x,y=p.y,z=p.z,visibility=p.visibility) for p in L]
  json.dump(dict(lm=f(r.pose_landmarks[0]),lmW=f(r.pose_world_landmarks[0])),open(f"{d}/{s['id']}.json",'w'))
  r.segmentation_masks[0].numpy_view().astype(np.float32).squeeze().tofile(f"{d}/{s['id']}.mask")
  print(s['id'],'ok')
  c=SG.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=im)).confidence_masks
  k=[m.numpy_view().squeeze() for m in c]
  sk=k[2]+k[3]
  sk.astype(np.float32).tofile(f"{d}/{s['id']}.skin")
