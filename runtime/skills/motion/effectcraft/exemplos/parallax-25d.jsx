// Parallax 2.5D testado em 25/10/2026 no EffectCraft 0.16 (MCP run_script): 3 camadas em Z diferentes + camera em dolly lateral.
// Resultado verificado: a camada da frente anda muito, a do meio pouco, o fundo quase nada.
// ATENCAO: a camera so fica "reta" se o Point of Interest andar junto com a posicao ("ADBE Anchor Point" na camera).
var c = app.project.items.addComp("parallax", 1080, 1920, 1, 4, 30);
function cam3d(name, col, w, h, z, x, y){ var l=c.layers.addSolid(col,name,w,h,1); l.threeDLayer=true;
  l.property("ADBE Transform Group").property("ADBE Position").setValue([x,y,z]); return l; }
// No video real: troque os solidos por [fundo sem a pessoa], [pessoa recortada], [primeiro plano], cada um num Z.
cam3d("fundo",  [0.2,0.25,0.6],  2600,3600, 1200, 540, 960);   // longe: precisa ser MAIOR que o quadro (escala ~ (1500+Z)/1500)
cam3d("meio",   [0.95,0.45,0.35], 500, 500,  500, 540, 900);
cam3d("frente", [1,0.82,0.4],     260, 260,    0, 300,1300);
var cam = c.layers.addCamera("cam",[540,960]);
var tg  = cam.property("ADBE Transform Group");
var pos = tg.property("ADBE Position"), poi = tg.property("ADBE Anchor Point"); // POI da camera = "ADBE Anchor Point"
pos.setValueAtTime(0,[340,960,-1500]); pos.setValueAtTime(4,[740,960,-1500]);   // dolly de 400 px
poi.setValueAtTime(0,[340,960,0]);     poi.setValueAtTime(4,[740,960,0]);      // POI acompanha
// Para suavizar: troque as chaves por ease in-out (nunca linear) e confira quadros em t=0, 2 e 3.9 (t = duracao da comp ja fica fora).
