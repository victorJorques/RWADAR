"""Entrega 2026-12-16.2 (copia de la 2026-12-16). Genera los maestros de portadas.json (1024×1024) en rwadar-editorial-source/<slug>.webp con el modelo «realvisxl» de
rwadar-editorial-source/ofertas/fotos.json (mismo estilo, negativo y ajustes que las fotos de las ofertas).
  RWADAR_MODELO=<carpeta del modelo> python portadas.py [--solo=slug1,slug2] [--semilla=N]"""
import json, os, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../..'))
ED = os.path.join(RAIZ, 'rwadar-editorial-source')
modelo = json.load(open(os.path.join(ED, 'ofertas', 'fotos.json'), encoding='utf-8'))['modelos']['realvisxl']
RUTA_P = os.path.join(AQUI, 'portadas.json'); spec = json.load(open(RUTA_P, encoding='utf-8'))
args = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
solo = set(filter(None, args.get('solo', '').split(','))); semilla = int(args['semilla']) if 'semilla' in args else None
pend = [p for p in spec['portadas'] if (p['maestro'][:-5] in solo) or (not solo and not os.path.exists(os.path.join(ED, p['maestro'])))]
if not pend: sys.exit('no hay portadas que generar')
import torch
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
torch.set_num_threads(os.cpu_count() or 4)
pipe = StableDiffusionXLPipeline.from_pretrained(os.environ.get('RWADAR_MODELO') or 'SG161222/RealVisXL_V5.0_Lightning', torch_dtype=torch.bfloat16, variant='fp16', use_safetensors=True)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, algorithm_type='sde-dpmsolver++', use_karras_sigmas=True)
pipe.set_progress_bar_config(disable=True)
a = modelo['ajustes']
for p in pend:
    s = semilla if semilla is not None else p['foto']['semilla']; t0 = time.time()
    with torch.inference_mode():
        img = pipe(prompt=f"{p['foto']['prompt']}, {modelo['estilo']}", negative_prompt=modelo['negativo'], width=1024, height=1024,
                   num_inference_steps=a['pasos'], guidance_scale=a['cfg'], generator=torch.Generator('cpu').manual_seed(s)).images[0]
    img.save(os.path.join(ED, p['maestro']), 'WEBP', quality=90, method=6)
    p['foto']['semilla'] = s
    print(p['maestro'], 'semilla', s, f'{time.time() - t0:.0f} s', flush=True)
json.dump(spec, open(RUTA_P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(RUTA_P, 'a').write('\n')
