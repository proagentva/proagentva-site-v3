# Pro Agent VA — version 3 (the ringing house)

A preview of the opening only. The page is an incoming call from a seller at 128 Maple St. Answer it, or let it ring, and the house reacts.

Separate from the live site and from `proagentva-site-design6`. Every page carries `noindex`.

```bash
npm install
npm run dev
npm run build
```

- `index.html` — all the words
- `src/main.js` — the story: ringing, missed, answered, both endings, optional sound
- `src/scene.js` — adds the light layers together in WebGL and switches rooms on and off
- `src/scene-meta.json` — brightness and framing for each set, written by the converter
- `public/scene` — one picture per light (`l-` wide screens, `p-` phones)
- `render/house.py` — the 3D house, in Blender (Python). `render/convert.py` turns its output into `public/scene`

Render again: `python house.py cams=l,p jobs=base,call,base+sign,porch,main,up1,up2,garage pre=f_ fmt=exr spp=40`, then `python convert.py f_`.

The call in the "Answer" path is a written example. A real recording can replace it.
