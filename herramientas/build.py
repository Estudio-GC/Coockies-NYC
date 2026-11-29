"""Genera la versión GitHub Pages (index.html) a partir de la fuente del Artifact."""
import sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
here = pathlib.Path(__file__).parent
adapter = (here / 'adapter.js').read_text(encoding='utf-8')

def rep(s, old, new, count=1):
    assert s.count(old) == count, (old[:60], s.count(old))
    return s.replace(old, new)

s = src
s = rep(s, '<meta name="claude:viewport-fit-sides" content="cover">\n', '')
if '<meta charset' not in s:
    s = '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="theme-color" content="#6a4028">\n<link rel="icon" type="image/png" href="img/icono-180.png">\n<link rel="apple-touch-icon" href="img/icono-180.png">\n<link rel="manifest" href="manifest.json">\n<meta name="apple-mobile-web-app-title" content="Cookies NYC">\n' + s
s = rep(s, '<script>\n{', '<script src="config.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js"></script>\n<script>\n{')
s = rep(s, '/* ---------- db ---------- */', adapter + '\n/* ---------- db ---------- */')
s = rep(s, "  db=await claude.use('db');\n  try{dl=await claude.use('downloads')}catch(e){dl=null}\n  if(!db){$('#status').textContent='Sin conexión a datos';$('#main').innerHTML='<div class=\"err\">No se pudo abrir la base de datos de la app. Abrila desde claude.ai con tu cuenta.</div>';return}",
        "  db=await openDb();dl=browserDl;\n  if(!db){$('#status').textContent='Sin conexión a datos';return}")
panel = '''
 <div class="panel mb" style="margin-top:16px"><h2>Cuenta y respaldo</h2><p class="note">Sesión iniciada como <b>${esc(USER?.email||'')}</b>. Los datos se guardan en tu base de Supabase y se ven igual desde la computadora y el celular.</p>
 <div class="flex"><button class="b g" id="a-exp">Descargar respaldo</button><button class="b g" id="a-impb" type="button">Importar respaldo…</button><input id="a-imp" type="file" accept=".json,application/json" hidden><button class="b g" id="a-out">Cerrar sesión</button></div>
 <p class="note">Importar agrega o reemplaza registros con el mismo ID; no borra los que no están en el archivo. · Versión de la app: {{VERSION}}</p><div id="a-rmsg"></div></div>`;'''
s = rep(s, 'Sin análisis tributario.</li></ul></div></div>`;', 'Sin análisis tributario.</li></ul></div></div>' + panel)
s = rep(s, "V.config.mount=()=>{", "V.config.mount=()=>{$('#a-exp').onclick=()=>exportarRespaldo();$('#a-impb').onclick=()=>$('#a-imp').click();$('#a-imp').onchange=e=>{const f=e.target.files[0];if(f)importarRespaldo(f,$('#a-rmsg'))};$('#a-out').onclick=async()=>{await SB.auth.signOut();location.reload()};")
if '</html>' not in s:
    s += '\n</body>\n</html>\n'
import datetime
s = s.replace('{{VERSION}}', datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%d/%m/%Y %H:%M'))
out = pathlib.Path(sys.argv[2]); out.write_text(s, encoding='utf-8'); print('ok', len(s))
