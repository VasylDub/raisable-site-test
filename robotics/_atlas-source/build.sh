#!/bin/bash
# Збирає один HTML-файл із src/. Запуск: bash build.sh
cd "$(dirname "$0")" && python3 - <<'P'
# -*- coding: utf-8 -*-
import io,glob
rd=lambda p: io.open(p,encoding='utf8').read()
h=rd('src/index.html').replace('/*CSS*/',rd('src/style.css').strip()+'\n'+rd('src/map/map.css').strip())
libs=''.join('<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/%s"></script>\n'%p for p in ('build/three.min.js','examples/js/controls/OrbitControls.js'))
tag=lambda fs:'<script>\n'+''.join(rd(f).rstrip()+'\n' for f in fs)+'</script>\n'
f=sorted(glob.glob('src/*.js'))
data=[x for x in f if '/5' in x]; ui=[x for x in f if '/6' in x]; three=[x for x in f if x not in data+ui]
h=h.replace('<!--LIBS-->\n',libs).replace('<!--SCRIPTS-->\n',tag(three)+tag(data)+tag(sorted(glob.glob('src/map/[0-9]*.js')))+tag(ui).replace('<script>\n','<script>\n{\n').replace('</script>','}\n</script>'))
io.open('Robotics_Atlas_3D.html','w',encoding='utf8').write(h)
print(len(h.encode('utf8'))//1024,'KB')
P
