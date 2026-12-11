#!/usr/bin/env python3
"""Gera as telas (.dc.html) do quadro de design do Curió.

Uso: python3 gerar_telas.py <pasta-de-saida>
Os endereços /_blob/ são os das ilustrações enviadas ao quadro.
"""
import json
import pathlib
import sys

IDS = """eu 3949ea3801f25fd550dc587942ee81d9
quero 61da0cc8c2d0781c63caa0b1fb707f11
mais 96ef417c9ee251a02a87b3a9201bb389
ajuda 224fe81b3b713fdb27b24829c34a985b
nao fda2a9594ffc9442ccc32dfc17e70866
sim 1aaecf3ba3a3531599f0c9514f92244a
parar 99c336f729fba6f1babb673710cd33c0
acabou a906235387b798d2fb3b6912600cfb64
ir 1b95ea4414502e0c44c7611f5712de90
comer e64e477637579a053f8c0b0e8ae1f6fd
beber 38a6ea55f704e2a95371de44250e2930
brincar 23dd4ae8eeddb308751f9f9e3e82d74d
banheiro aed1b00305291f377494a7b918a10a7f
dormir ffeb90b69e70e91f9c145a9594c2899e
mamae d848719cb5e0e2870c86cedea0cbcb59
papai 083643f7b224adfcdaf2c1b97c9faddc
comidas cf587c72c2fe8b496a86a5b9a3438151
brinquedos 29c1955616f85c5c700d086cdc8e0d39
sentimentos 88d30ee7cb00b1a5cd3146edc52ff4ac
agua ee7ab1426209cfce8ba53e22beae03aa
suco 1120dc8a000354a0eb96d52c0ee73486
leite 8fe6eca812e8f403f31140312d359209
banana 4371a35d5be8d3a4797cb7a616927cec
maca 8e75d8b96b838644175f3ca87f05b1cf
pao e9c0570d67d11f876e49334883c60c2e
arroz 4decef7d954b1d8d69c45a490fc2bff3
biscoito a8de676e41869b62479617c6b3d95ce3
pao-de-queijo 021f96fb277fc656211e244d1da26b6f
iogurte 30d18114ffd4e280f3609a7fd78e16a2
bola 0ed030a7aace247e7da4762849061fb3
carrinho 499ad5250b561cd567fdbdb3d8f29f4f
blocos 58081f6901cc67b378ea6bf2b2b0be7a
dinossauro d6274aa15b76c585783d4d7d98f8e29a
bolhas 82b27d1c509d51f5927a54439ad27540
massinha 8c9803d5170c83a78db42a802cc40808
livro 2c73a52833a0011bdc66c19052fc2f99
musica 332341266a8a4cc83012f0c7b7e3a931
feliz 03316a168a410f75394e78b31d55c8a6
triste c8024638dd5bf5fcef12a10888efa56b
bravo ec0adbc22303e80ca9d1fd1bc2d3011c
medo cfaa841d13852388f069e07b36bdef5d
cansado 928f50b4aaf9a1a9ba84e9e00aabcfee
calmo 15e35b582fcb2c45a5c4716fd536404a
dor 67bb54f38f592cb4c2dd4697be71c9b1
acordar f05f994ce8cd340551bf817360422288
escovar 5370fcf4eb807fc400c142bd80726d02
roupa 7914bbd4e724c9fb99f1d1f3c8adb082
escola 13f8bd442d41bf432699808097b4e862
parque 35e5c86c870faadee05989ccbf9d0a20
banho 011062e5d8fffcbebaa2cbd6fb305233
respirar d0818b6e8e0c6c32f50b9c5d7766903b
abraco b42f669438208427b85d5d4606f06c5f
fone fb94d9cb834cc475ff360de99884240e
cantinho cbae14b10a55b6914112523c668b366a
casa 90f2b8b523842bef8db52748f1b585cf
falar 320e0430967d6259053dd41fed7e0acb
curio 5430f7f4c2b6b35c904e56596136519e
curio-cantando e4f27e904e1a61735f21e4478cdee367
curio-calmo ade48bc3bd5b442aeb17ddcab0251676
lanche a3e01bf8d4f2914a485f81c0315b66ef"""
IMG = {n: f"/_blob/{i}" for n, i in (l.split() for l in IDS.splitlines())}

INK = "#221F29"
MUTE = "#55515F"
BG = "#EDF0F3"
CHEST = "#A4472A"
LINE = "#C9CED6"
FONT = "Andika, 'Atkinson Hyperlegible', sans-serif"
CLASSES = {  # fundo, borda
    "pessoa": ("#FFF0B3", "#B98C00"),
    "verbo": ("#D7F0D3", "#358A43"),
    "descritivo": ("#D8E9FB", "#3474BD"),
    "substantivo": ("#FFE2C6", "#C4690F"),
    "social": ("#FBDCE6", "#C24E77"),
    "pergunta": ("#E8DFF8", "#7B57BC"),
    "negacao": ("#FBD5CF", "#BC3925"),
    "pasta": ("#FFFFFF", "#575E6D"),
}


def img(n, tam, alt="", extra=""):
    return f'<img src="{IMG[n]}" alt="{alt}" width="{tam}" height="{tam}" style="display:block;flex:none;{extra}">'


def page(titulo, w, h, corpo, script="renderVals() { return {}; }", props=None, bg=BG):
    pr = dict(props or {})
    pr["$preview"] = {"width": w, "height": h}
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap">
<style>
body{{margin:0}}
a{{color:{CHEST};text-decoration:none}}a:hover{{color:#7E3420}}
button{{font-family:inherit;cursor:pointer;color:inherit}}
button:active,a:active{{transform:scale(.97)}}
button:focus-visible,a:focus-visible{{outline:5px solid #1D5FD0;outline-offset:2px}}
@media (prefers-reduced-motion: no-preference){{button,a{{transition:transform .08s}}}}
</style>
</helmet>
<div style="width:{w}px;height:{h}px;box-sizing:border-box;position:relative;overflow:hidden;background:{bg};color:{INK};font-family:{FONT}">
{corpo}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps(pr, ensure_ascii=False)}'>
class Component extends DCLogic {{
{script}
}}
</script>
</body>
</html>
"""


FALAR_JS = """speak(t, rate) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = rate || 0.9; s.speak(u);
  } catch (e) {}
}"""

BTN = "border:0;background:#fff;border-radius:24px;box-shadow:0 3px 0 rgba(34,31,41,.16)"


def lock_icon(s=26, cor=MUTE):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{cor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'


def back_btn(destino, rotulo="Voltar para a prancha"):
    return f'<a href="{destino}" aria-label="{rotulo}" style="display:flex;align-items:center;justify-content:center;width:104px;height:104px;background:#fff;border-radius:28px;box-shadow:0 3px 0 rgba(34,31,41,.16);flex:none">{img("casa", 70)}</a>'


# ------------------------------------------------------------------ prancha
def board(titulo, pagina="inicio", visiveis="todas", retrato=False, inicial=None):
    w, h = (800, 1280) if retrato else (1280, 800)
    cols = 4 if retrato else 6
    vals = {n: IMG[n] for n in IMG}
    corpo = f"""<div style="display:flex;flex-direction:column;gap:16px;height:100%;box-sizing:border-box;padding:20px">
  <div style="display:flex;gap:14px;align-items:stretch;height:136px;flex:none">
    <button aria-label="Início" onClick="{{{{ goHome }}}}" style="{BTN};width:{104 if retrato else 120}px;display:flex;align-items:center;justify-content:center;flex:none">{img("casa", 76)}</button>
    <a href="MenuAtividades.dc.html" aria-label="Atividades" style="{BTN};border:4px solid {INK};width:{104 if retrato else 150}px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:{INK};flex:none;box-sizing:border-box">{img("curio-cantando", 76)}<span style="font-size:{13 if retrato else 19}px;font-weight:700">ATIVIDADES</span></a>
    <div style="flex:1;min-width:0;background:#fff;border-radius:24px;border:3px solid {LINE};display:flex;align-items:center;gap:10px;padding:0 12px;overflow:hidden">
      <sc-if value="{{{{ vazia }}}}" hint-placeholder-val="{{{{ true }}}}">{img("curio", 92, "Curió esperando", "opacity:.9")}</sc-if>
      <sc-for list="{{{{ frase }}}}" as="f" hint-placeholder-count="0">
        <div style="display:flex;flex-direction:column;align-items:center;width:{92 if retrato else 112}px;flex:none">
          <img src="{{{{ f.img }}}}" alt="" width="76" height="76">
          <span style="font-size:15px;font-weight:700;line-height:1.15;text-align:center">{{{{ f.rotulo }}}}</span>
        </div>
      </sc-for>
    </div>
    <button aria-label="Apagar a última figura" onClick="{{{{ apagar }}}}" style="{BTN};width:{88 if retrato else 100}px;display:flex;align-items:center;justify-content:center;flex:none">
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9l5 6M17 9l-5 6"/></svg>
    </button>
    <button aria-label="Falar a frase" onClick="{{{{ falarTudo }}}}" style="border:0;border-radius:24px;background:{CHEST};box-shadow:0 4px 0 #6F2C18;width:{112 if retrato else 160}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#fff;flex:none">
      <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11"/></svg>
      <span style="font-size:22px;font-weight:700">FALAR</span>
    </button>
  </div>
  <div style="flex:1;display:grid;grid-template-columns:repeat({cols}, minmax(0, 1fr));grid-auto-rows:minmax(0, 1fr);gap:14px">
    <sc-for list="{{{{ celulas }}}}" as="c" hint-placeholder-count="{cols * 3}">
      <button aria-label="{{{{ c.nome }}}}" onClick="{{{{ c.tocar }}}}" style="{{{{ c.estilo }}}}">
        <sc-if value="{{{{ c.pasta }}}}" hint-placeholder-val="{{{{ false }}}}"><span style="position:absolute;left:-4px;top:-12px;width:74px;height:16px;border-radius:12px 12px 0 0;background:#575E6D"></span></sc-if>
        <img src="{{{{ c.img }}}}" alt="" style="width:{'116px' if not retrato else '128px'};height:{'116px' if not retrato else '128px'};max-height:72%">
        <span style="font-size:{'20px' if not retrato else '23px'};font-weight:700;line-height:1.1;text-align:center">{{{{ c.rotulo }}}}</span>
      </button>
    </sc-for>
  </div>
</div>"""

    script = f"""state = {{ pagina: null, frase: null, ativo: null }};
{FALAR_JS}
renderVals() {{
  const U = {json.dumps(vals)};
  const CL = {json.dumps(CLASSES)};
  const up = this.props.maiusculas ?? true;
  const fases = this.props.visiveis ?? '{visiveis}';
  const retrato = {str(retrato).lower()};
  const T = (nome, img, classe, extra) => Object.assign({{ nome, img, classe }}, extra || {{}});
  const eu = T('eu','eu','pessoa'), quero = T('quero','quero','verbo'), mais = T('mais','mais','descritivo'),
        ajuda = T('ajuda','ajuda','verbo'), sim = T('sim','sim','social'), nao = T('não','nao','negacao');
  const inicio = [
    eu, quero, T('comer','comer','verbo'), T('beber','beber','verbo'), T('mamãe','mamae','pessoa'), T('comidas','comidas','pasta',{{ir:'comidas'}}),
    mais, ajuda, T('brincar','brincar','verbo'), T('banheiro','banheiro','substantivo'), T('papai','papai','pessoa'), T('brinquedos','brinquedos','pasta',{{ir:'brinquedos'}}),
    sim, nao, T('acabou','acabou','social'), T('parar','parar','negacao'), T('dormir','dormir','verbo'), T('sentir','sentimentos','pasta',{{ir:'sentir'}})
  ];
  const S = (l) => l.map((x) => T(x[0], x[1], 'substantivo'));
  const D = (l) => l.map((x) => T(x[0], x[1], 'descritivo'));
  const temas = {{
    comidas: S([['água','agua'],['suco','suco'],['leite','leite'],['banana','banana'],['maçã','maca'],['pão','pao'],['arroz e feijão','arroz'],['biscoito','biscoito'],['pão de queijo','pao-de-queijo'],['iogurte','iogurte']]),
    brinquedos: S([['bola','bola'],['carrinho','carrinho'],['blocos','blocos'],['dinossauro','dinossauro'],['bolhas','bolhas'],['massinha','massinha'],['livro','livro'],['música','musica']]),
    sentir: D([['feliz','feliz'],['triste','triste'],['bravo','bravo'],['com medo','medo'],['cansado','cansado'],['calmo','calmo'],['dor','dor'],['abraço','abraco'],['barulho','fone']])
  }};
  const pagina = this.state.pagina ?? '{pagina}';
  let lista;
  if (pagina === 'inicio') lista = inicio;
  else {{
    // o núcleo fica sempre nas duas primeiras colunas, no mesmo lugar
    const nucleo = [eu, quero, mais, ajuda, sim, nao];
    const t = temas[pagina].slice();
    lista = [];
    for (let r = 0; r < 3; r++) {{
      lista.push(nucleo[r*2], nucleo[r*2+1]);
      for (let c = 0; c < 4; c++) lista.push(t.shift() || null);
    }}
  }}
  if (retrato) {{
    const ordem = [0,1,2,3, 6,7,8,9, 12,13,14,15, 4,10,16, 5,11,17];
    lista = ordem.map((i) => lista[i]);
    lista.splice(15, 0, null);
  }}
  const poucas = ['quero','comer','beber','mais','ajuda','não','acabou','banheiro','comidas'];
  const frase = this.state.frase ?? {json.dumps(inicial or [], ensure_ascii=False)};
  const txt = (s) => up ? s.toLocaleUpperCase('pt-BR') : s;
  const base = 'position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;border-radius:24px;min-width:0;min-height:0;';
  const celulas = lista.map((x, i) => {{
    const oculta = !x || (fases === 'começo' && pagina === 'inicio' && !poucas.includes(x.nome));
    if (oculta) return {{ nome: 'vazio', rotulo: '', img: U.curio, pasta: false, tocar: () => {{}}, estilo: base + 'visibility:hidden;border:0;background:transparent' }};
    const [bg, bd] = CL[x.classe];
    const ativo = this.state.ativo === x.nome;
    return {{
      nome: x.nome, rotulo: txt(x.nome), img: U[x.img], pasta: x.classe === 'pasta',
      estilo: base + 'background:' + bg + ';border:4px solid ' + bd + ';' + (ativo ? 'outline:8px solid {INK};outline-offset:0;transform:scale(1.04);z-index:2' : 'box-shadow:0 4px 0 rgba(34,31,41,.14)'),
      tocar: () => {{
        this.speak(x.nome);
        if (x.ir) this.setState({{ pagina: x.ir, ativo: null }});
        else this.setState({{ ativo: x.nome, frase: frase.concat([[x.nome, x.img]]).slice(retrato ? -3 : -5) }});
      }}
    }};
  }});
  return {{
    celulas,
    frase: frase.map((f) => ({{ rotulo: txt(f[0]), img: U[f[1]] }})),
    vazia: frase.length === 0,
    goHome: () => this.setState({{ pagina: 'inicio', ativo: null }}),
    apagar: () => this.setState({{ frase: frase.slice(0, -1), ativo: null }}),
    falarTudo: () => this.speak(frase.map((f) => f[0]).join(' '), 0.8)
  }};
}}"""
    return page(titulo, w, h, corpo, script, {
        "maiusculas": {"editor": "boolean", "default": True},
        "visiveis": {"editor": "enum", "options": ["todas", "começo"], "default": visiveis},
    })


def botao_adulto(texto, canto=True):
    pos = "position:absolute;right:24px;top:24px;" if canto else "margin-left:auto;"
    return f'<a href="Portao.dc.html" style="{pos}display:flex;align-items:center;gap:10px;height:56px;padding:0 22px;border:2px solid {INK};border-radius:18px;background:#fff;color:{INK};font-size:18px;font-weight:700">{lock_icon(22, INK)}{texto}</a>'


def menu_atividades():
    itens = [("Agenda", "escola", "MEU DIA"), ("PrimeiroDepois", "ir", "PRIMEIRO E DEPOIS"), ("Temporizador", "curio-calmo", "TEMPORIZADOR"),
             ("Calma", "calmo", "COMO ESTOU"), ("Dor", "dor", "ONDE DÓI?"), ("Atividades", "blocos", "BRINCAR")]
    cards = "".join(f'<a href="{h}.dc.html" style="height:250px;border-radius:36px;border:4px solid {LINE};background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:{INK};font-size:30px;font-weight:700">{img(i, 160)}{n}</a>' for h, i, n in itens)
    corpo = f"""<div style="display:flex;align-items:center;gap:24px;padding:24px">{back_btn("Main.dc.html")}<h1 style="margin:0;font-size:48px">O QUE VAMOS FAZER?</h1>{botao_adulto("Área do adulto", False)}</div>
<div style="display:grid;grid-template-columns:repeat(3, 360px);gap:28px;justify-content:center;padding-top:60px">{cards}</div>"""
    return page("Menu de atividades", 1280, 800, corpo)


# ------------------------------------------------------------------ comunicação e apoios
def frase_cheia():
    cards = "".join(
        f'<div style="width:320px;height:400px;background:{CLASSES[c][0]};border:6px solid {CLASSES[c][1]};border-radius:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">{img(i, 270, t)}<span style="font-size:56px;font-weight:700">{t}</span></div>'
        for i, t, c in [("quero", "QUERO", "verbo"), ("comer", "COMER", "verbo"), ("banana", "BANANA", "substantivo")]
    )
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Main.dc.html")}</div>
<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
  <div style="display:flex;gap:32px">{cards}</div>
  <button onClick="{{{{ falar }}}}" style="border:0;border-radius:60px;background:{CHEST};color:#fff;box-shadow:0 6px 0 #6F2C18;height:116px;padding:0 56px;display:flex;align-items:center;gap:20px;font-size:40px;font-weight:700">{img("curio-cantando", 96)}OUVIR DE NOVO</button>
</div>"""
    return page("Frase em tela cheia", 1280, 800, corpo, FALAR_JS + "\nrenderVals() { return { falar: () => this.speak('quero comer banana', 0.75) }; }", bg="#FFFFFF")


def primeiro_depois():
    def card(i, titulo, nome, estilo, selo):
        return f"""<div style="{{{{ {estilo} }}}}">
  <span style="font-size:34px;font-weight:700;color:{MUTE}">{titulo}</span>{img(i, 300, nome)}<span style="font-size:48px;font-weight:700">{nome}</span>{selo}
</div>"""
    selo = f'<sc-if value="{{{{ feito }}}}" hint-placeholder-val="{{{{ false }}}}"><span style="position:absolute;right:-20px;top:-20px">{img("sim", 120, "feito")}</span></sc-if>'
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Main.dc.html")}</div>{botao_adulto("Mudar")}
<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px">
  <div style="display:flex;align-items:center;gap:40px">
    {card("escovar", "PRIMEIRO", "ESCOVAR", "a", selo)}
    <svg width="130" height="100" viewBox="0 0 130 100" aria-hidden="true"><path d="M8 34h62V10l52 40-52 40V66H8z" fill="{INK}"/></svg>
    {card("brincar", "DEPOIS", "BRINCAR", "b", "")}
  </div>
  <button onClick="{{{{ alternar }}}}" style="{BTN};height:104px;padding:0 48px;display:flex;align-items:center;gap:18px;font-size:34px;font-weight:700;border:5px solid #358A43">{img("sim", 62)}{{{{ rotulo }}}}</button>
</div>"""
    script = """state = { feito: false };
renderVals() {
  const f = this.state.feito;
  const base = 'position:relative;width:400px;height:470px;border-radius:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#fff;';
  const foco = base + 'border:10px solid #221F29';
  const espera = base + 'border:4px solid #C9CED6';
  return { feito: f, a: f ? espera : foco, b: f ? foco : espera, rotulo: f ? 'RECOMEÇAR' : 'PRONTO',
           alternar: () => this.setState({ feito: !f }) };
}"""
    return page("Primeiro e depois", 1280, 800, corpo, script)


def agenda():
    itens = [["ACORDAR", "acordar"], ["ESCOVAR", "escovar"], ["ROUPA", "roupa"], ["ESCOLA", "escola"], ["PARQUE", "parque"], ["BANHO", "banho"]]
    vals = [[t, IMG[i]] for t, i in itens]
    corpo = f"""<div style="display:flex;align-items:center;gap:24px;padding:24px">{back_btn("Main.dc.html")}<h1 style="margin:0;font-size:48px">MEU DIA</h1>{botao_adulto("Mudar", False)}</div>
<div style="display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:16px;padding:40px 24px 0">
  <sc-for list="{{{{ itens }}}}" as="i" hint-placeholder-count="6">
    <div style="{{{{ i.estilo }}}}">
      <img src="{{{{ i.img }}}}" alt="" width="160" height="160" style="{{{{ i.figura }}}}">
      <span style="font-size:28px;font-weight:700">{{{{ i.nome }}}}</span>
      <sc-if value="{{{{ i.feito }}}}" hint-placeholder-val="{{{{ false }}}}"><span style="position:absolute;top:-30px">{img("sim", 72, "feito")}</span></sc-if>
    </div>
  </sc-for>
</div>
<div style="display:flex;justify-content:center;margin-top:60px">
  <button onClick="{{{{ avancar }}}}" style="{BTN};border:5px solid #358A43;height:112px;padding:0 56px;display:flex;align-items:center;gap:18px;font-size:38px;font-weight:700">{img("sim", 66)}{{{{ rotulo }}}}</button>
</div>"""
    script = f"""state = {{ n: 2 }};
{FALAR_JS}
renderVals() {{
  const n = this.state.n, L = {json.dumps(vals, ensure_ascii=False)};
  const base = 'position:relative;height:320px;border-radius:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;';
  return {{
    itens: L.map((x, k) => ({{
      nome: x[0], img: x[1], feito: k < n,
      figura: k < n ? 'opacity:.4' : 'opacity:1',
      estilo: base + (k === n ? 'background:#fff;border:10px solid #221F29;transform:scale(1.08)' : k < n ? 'background:#DDE2E8;border:4px solid #DDE2E8' : 'background:#fff;border:4px solid #C9CED6')
    }})),
    rotulo: n >= L.length ? 'COMEÇAR DE NOVO' : 'PRONTO',
    avancar: () => {{ const p = n >= L.length ? 0 : n + 1; this.setState({{ n: p }}); if (L[p]) this.speak('agora ' + L[p][0].toLowerCase()); }}
  }};
}}"""
    return page("Agenda do dia", 1280, 800, corpo, script)


def temporizador():
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Main.dc.html")}</div>{botao_adulto("Mudar")}
<div style="height:100%;display:flex;align-items:center;justify-content:center;gap:80px">
  <div style="display:flex;flex-direction:column;align-items:center;gap:28px">
    <div role="img" aria-label="Tempo que falta" style="{{{{ disco }}}}"><div style="width:230px;height:230px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center">{img("curio-calmo", 180)}</div></div>
    <button onClick="{{{{ iniciar }}}}" style="{BTN};height:96px;padding:0 48px;font-size:32px;font-weight:700;border:4px solid {INK}">{{{{ rotulo }}}}</button>
  </div>
  <div style="width:340px;height:430px;border-radius:44px;background:#fff;border:4px solid {LINE};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
    <span style="font-size:32px;font-weight:700;color:{MUTE}">DEPOIS</span>{img("banho", 260, "banho")}<span style="font-size:44px;font-weight:700">BANHO</span>
  </div>
</div>"""
    script = """state = { resta: 0.7, rodando: false };
componentWillUnmount() { clearInterval(this.t); }
renderVals() {
  const r = this.state.resta, g = Math.round(r * 360);
  return {
    disco: 'width:440px;height:440px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:6px solid #221F29;background:conic-gradient(#2BA7A0 0deg ' + g + 'deg, #DDE2E8 ' + g + 'deg 360deg)',
    rotulo: this.state.rodando ? 'PARAR' : 'COMEÇAR',
    iniciar: () => {
      clearInterval(this.t);
      if (this.state.rodando) { this.setState({ rodando: false }); return; }
      this.setState({ rodando: true, resta: 1 });
      this.t = setInterval(() => {
        const n = Math.max(0, this.state.resta - 1 / 60);
        if (n === 0) clearInterval(this.t);
        this.setState({ resta: n, rodando: n > 0 });
      }, 1000);
    }
  };
}"""
    return page("Temporizador visual", 1280, 800, corpo, script)


def calma():
    def grande(i, nome, handler, tam=170, larg=216):
        return f'<button onClick="{{{{ {handler} }}}}" style="{BTN};width:{larg}px;height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:4px solid {LINE}">{img(i, tam)}<span style="font-size:28px;font-weight:700">{nome}</span></button>'
    sent = "".join(grande(i, n, h) for i, n, h in [("feliz", "FELIZ", "feliz"), ("triste", "TRISTE", "triste"), ("bravo", "BRAVO", "bravo"), ("medo", "COM MEDO", "medo"), ("cansado", "CANSADO", "cansado")])
    estr = "".join(grande(i, n, h, 200, 270) for i, n, h in [("respirar", "RESPIRAR", "respirar"), ("abraco", "ABRAÇO", "abraco"), ("fone", "FONE", "fone"), ("cantinho", "CANTINHO", "cantinho")])
    corpo = f"""<div style="display:flex;align-items:center;gap:24px;padding:24px">{back_btn("Main.dc.html")}<h1 style="margin:0;font-size:44px">{{{{ titulo }}}}</h1></div>
<sc-if value="{{{{ passo1 }}}}" hint-placeholder-val="{{{{ true }}}}"><div style="display:flex;justify-content:center;gap:22px;padding-top:110px">{sent}</div></sc-if>
<sc-if value="{{{{ passo2 }}}}" hint-placeholder-val="{{{{ false }}}}"><div style="display:flex;flex-direction:column;align-items:center;gap:56px;padding-top:80px"><div style="display:flex;gap:24px">{estr}</div><button onClick="{{{{ voltar }}}}" style="{BTN};height:88px;padding:0 40px;font-size:28px;font-weight:700">ESCOLHER OUTRO SENTIMENTO</button></div></sc-if>"""
    script = f"""state = {{ s: null }};
{FALAR_JS}
renderVals() {{
  const s = this.state.s;
  const sentir = (t) => () => {{ this.speak('estou ' + t); this.setState({{ s: t }}); }};
  const fazer = (t) => () => this.speak(t);
  return {{
    titulo: s ? 'O QUE AJUDA?' : 'COMO VOCÊ ESTÁ?', passo1: !s, passo2: !!s,
    feliz: sentir('feliz'), triste: sentir('triste'), bravo: sentir('bravo'), medo: sentir('com medo'), cansado: sentir('cansado'),
    respirar: fazer('quero respirar'), abraco: fazer('quero um abraço'), fone: fazer('quero o fone'), cantinho: fazer('quero meu cantinho'),
    voltar: () => this.setState({{ s: null }})
  }};
}}"""
    return page("Sentimentos e calma", 1280, 800, corpo, script)


def dor():
    skin, k = "#C98B62", "#2B2730"
    corpo_svg = f"""<svg width="420" height="660" viewBox="0 0 420 660" aria-hidden="true" style="display:block">
<g stroke="{k}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M142 232L62 352q-10 22 12 28t34-12l62-92z" fill="{skin}"/><path d="M278 232l80 120q10 22-12 28t-34-12l-62-92z" fill="{skin}"/>
<path d="M150 420v196q2 26 28 26t26-26l6-150 6 150q0 26 26 26t28-26V420z" fill="{skin}"/>
<path d="M146 394h128l6 106h-60l-10-46-10 46h-60z" fill="#3D84D6"/>
<path d="M140 232q18-32 70-32t70 32l-6 172H146z" fill="#FFCB3D"/>
<circle cx="210" cy="118" r="90" fill="{skin}"/>
<path d="M122 106C112 10 308 10 298 106c-24-44-152-44-176 0z" fill="#3A2620"/>
</g><circle cx="178" cy="120" r="9" fill="{k}"/><circle cx="242" cy="120" r="9" fill="{k}"/><path d="M182 160q28 18 56 0" fill="none" stroke="{k}" stroke-width="7" stroke-linecap="round"/></svg>"""
    pontos = [("cabeça", 160, 12, 100, 70), ("boca", 160, 140, 100, 54), ("ouvido", 100, 90, 56, 70), ("barriga", 150, 300, 120, 90), ("peito", 150, 220, 120, 72), ("braço", 58, 286, 80, 90), ("perna", 150, 500, 120, 110)]
    hot = "".join(f'<button aria-label="{n}" onClick="{{{{ p{k_} }}}}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:50%;{{{{ m{k_} }}}}"></button>' for k_, (n, x, y, w, h) in enumerate(pontos))
    graus = "".join(f'<button onClick="{{{{ g{i} }}}}" style="width:184px;height:210px;border-radius:32px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;{{{{ s{i} }}}}">{img(f, 120)}<span style="font-size:28px;font-weight:700">{n}</span></button>' for i, (f, n) in enumerate([("calmo", "POUCO"), ("triste", "MÉDIO"), ("dor", "MUITO")]))
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Main.dc.html")}</div>
<div style="position:absolute;left:210px;top:80px;width:420px;height:660px">{corpo_svg}{hot}</div>
<div style="position:absolute;left:660px;top:120px;width:600px;display:flex;flex-direction:column;gap:36px">
  <h1 style="margin:0;font-size:56px">ONDE DÓI?</h1>
  <div style="font-size:40px;font-weight:700;color:{CHEST};height:60px">{{{{ onde }}}}</div>
  <div style="display:flex;gap:18px">{graus}</div>
</div>"""
    nomes = [p_[0] for p_ in pontos]
    script = f"""state = {{ p: 3, g: null }};
{FALAR_JS}
renderVals() {{
  const N = {json.dumps(nomes, ensure_ascii=False)}, G = ['um pouco', 'mais ou menos', 'muito'];
  const frase = (p, g) => 'dói ' + (g === null ? '' : G[g] + ' ') + (p === 'braço' || p === 'ouvido' || p === 'peito' ? 'o ' : 'a ') + p;
  const out = {{ onde: frase(N[this.state.p], this.state.g).toLocaleUpperCase('pt-BR') }};
  N.forEach((n, i) => {{
    out['p' + i] = () => {{ this.speak(frase(n, this.state.g)); this.setState({{ p: i }}); }};
    out['m' + i] = this.state.p === i ? 'background:rgba(229,83,61,.4);border:7px solid #BC3925' : 'background:transparent;border:3px dashed rgba(34,31,41,.28)';
  }});
  [0, 1, 2].forEach((i) => {{
    out['g' + i] = () => {{ this.speak(frase(N[this.state.p], i)); this.setState({{ g: i }}); }};
    out['s' + i] = this.state.g === i ? 'border:9px solid #221F29' : 'border:4px solid #C9CED6';
  }});
  return out;
}}"""
    return page("Onde dói", 1280, 800, corpo, script)


# ------------------------------------------------------------------ atividades
def atividades():
    def card(href, i, nome, sub):
        return f'<a href="{href}" style="width:360px;height:460px;background:#fff;border-radius:44px;box-shadow:0 5px 0 rgba(34,31,41,.16);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:{INK}">{img(i, 260)}<span style="font-size:44px;font-weight:700">{nome}</span><span style="font-size:24px;color:{MUTE}">{sub}</span></a>'
    corpo = f"""<div style="display:flex;align-items:center;gap:24px;padding:24px">{back_btn("Main.dc.html")}<h1 style="margin:0;font-size:48px">BRINCAR E APRENDER</h1></div>
<div style="display:flex;justify-content:center;gap:40px;padding-top:70px">
{card("Cade.dc.html", "curio", "CADÊ?", "ouvir e achar")}
{card("Cade.dc.html", "blocos", "IGUAIS", "juntar os pares")}
{card("Repetir.dc.html", "curio-cantando", "CANTA COMIGO", "ouvir e repetir")}
</div>"""
    return page("Atividades", 1280, 800, corpo)


def cade():
    rodadas = [["a banana", 0, ["banana", "bola", "carrinho"]], ["a bola", 2, ["livro", "dinossauro", "bola"]], ["o leite", 1, ["biscoito", "leite", "maca"]]]
    urls = {n: IMG[n] for r in rodadas for n in r[2]}
    ops = "".join(f'<button aria-label="Opção {i + 1}" onClick="{{{{ t{i} }}}}" style="width:330px;height:360px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center;{{{{ s{i} }}}}"><img src="{{{{ i{i} }}}}" alt="" width="260" height="260"></button>' for i in range(3))
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Atividades.dc.html", "Voltar para as atividades")}</div>
<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px">
  <button onClick="{{{{ ouvir }}}}" style="{BTN};height:170px;padding:0 48px 0 24px;border-radius:90px;display:flex;align-items:center;gap:24px;font-size:52px;font-weight:700">{img("curio-cantando", 140)}{{{{ pergunta }}}}</button>
  <div style="display:flex;gap:40px">{ops}</div>
  <div style="display:flex;gap:18px" aria-label="Progresso"><span style="{{{{ d0 }}}}"></span><span style="{{{{ d1 }}}}"></span><span style="{{{{ d2 }}}}"></span></div>
</div>"""
    script = f"""state = {{ n: 0, erros: [], certo: false }};
{FALAR_JS}
componentWillUnmount() {{ clearTimeout(this.t); }}
renderVals() {{
  const R = {json.dumps(rodadas, ensure_ascii=False)}, U = {json.dumps(urls)};
  const n = this.state.n, [nome, alvo, ops] = R[n], er = this.state.erros, ok = this.state.certo;
  const out = {{
    pergunta: ok ? 'ISSO! ' + nome.toLocaleUpperCase('pt-BR') : 'CADÊ ' + nome.toLocaleUpperCase('pt-BR') + '?',
    ouvir: () => this.speak('cadê ' + nome + '?')
  }};
  ops.forEach((o, i) => {{
    out['i' + i] = U[o];
    let s = 'border:5px solid #C9CED6';
    if (ok && i === alvo) s = 'border:12px solid #358A43;transform:scale(1.07)';
    else if (ok || er.includes(i)) s = 'border:5px solid #DDE2E8;opacity:.35';
    else if (er.length >= 2 && i === alvo) s = 'border:12px solid #221F29';
    out['s' + i] = s;
    out['t' + i] = () => {{
      if (ok) return;
      if (i === alvo) {{
        this.speak('isso! ' + nome); this.setState({{ certo: true }});
        this.t = setTimeout(() => this.setState({{ n: (n + 1) % R.length, erros: [], certo: false }}), 2200);
      }} else {{ this.speak('cadê ' + nome + '?'); this.setState({{ erros: er.concat([i]) }}); }}
    }};
  }});
  [0, 1, 2].forEach((i) => out['d' + i] = 'width:28px;height:28px;border-radius:50%;border:4px solid #221F29;background:' + (i <= n ? '#221F29' : 'transparent'));
  return out;
}}"""
    return page("Atividade Cadê", 1280, 800, corpo, script)


def repetir():
    def acao(h, rotulo, icone, estilo):
        return f'<button onClick="{{{{ {h} }}}}" style="width:300px;height:132px;border-radius:36px;display:flex;align-items:center;justify-content:center;gap:16px;font-size:30px;font-weight:700;{estilo}">{icone}{rotulo}</button>'
    mic = '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
    corpo = f"""<div style="position:absolute;left:24px;top:24px">{back_btn("Atividades.dc.html", "Voltar para as atividades")}</div>
<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">
  <div style="display:flex;align-items:center;gap:40px">
    <div style="width:480px;height:440px;border-radius:48px;background:#fff;border:6px solid {CLASSES['substantivo'][1]};display:flex;flex-direction:column;align-items:center;justify-content:center">
      {img("banana", 300, "banana")}
      <div style="display:flex;gap:12px;font-size:60px;font-weight:700"><span style="{{{{ s0 }}}}">BA</span><span style="{{{{ s1 }}}}">NA</span><span style="{{{{ s2 }}}}">NA</span></div>
    </div>
    {img("curio-cantando", 260, "Curió cantando")}
  </div>
  <div style="display:flex;gap:24px">
    {acao("ouvir", "OUVIR", img("falar", 64), f"background:#fff;border:5px solid {INK}")}
    {acao("devagar", "DEVAGAR", img("curio-calmo", 76), f"background:#fff;border:5px solid {INK}")}
    {acao("minha", "{{ vez }}", mic, f"background:{CHEST};color:#fff;border:5px solid {CHEST}")}
  </div>
</div>"""
    script = f"""state = {{ s: -1, ouvindo: false }};
{FALAR_JS}
componentWillUnmount() {{ (this.ts || []).forEach(clearTimeout); }}
renderVals() {{
  const out = {{
    vez: this.state.ouvindo ? 'PRONTO' : 'MINHA VEZ',
    ouvir: () => this.speak('banana', 0.9),
    devagar: () => {{
      (this.ts || []).forEach(clearTimeout);
      this.speak('ba. na. na.', 0.6);
      this.ts = [0, 1, 2, -1].map((v, i) => setTimeout(() => this.setState({{ s: v }}), i * 800));
    }},
    minha: () => this.setState({{ ouvindo: !this.state.ouvindo }})
  }};
  [0, 1, 2].forEach((i) => out['s' + i] = 'padding:0 12px;border-radius:16px;background:' + (this.state.s === i ? '#FFCB3D' : 'transparent'));
  return out;
}}"""
    return page("Ouvir e repetir", 1280, 800, corpo, script)


# ------------------------------------------------------------------ entrada e adulto
def primario(texto, href):
    return f'<a href="{href}" style="display:inline-flex;align-items:center;justify-content:center;height:72px;padding:0 44px;border-radius:20px;background:{CHEST};color:#fff;font-size:24px;font-weight:700">{texto}</a>'


def boas_vindas():
    corpo = f"""<div style="height:100%;display:flex;align-items:center;justify-content:center;gap:60px">
  {img("curio-cantando", 440, "Curió, o mascote, cantando")}
  <div style="width:520px;display:flex;flex-direction:column;gap:24px;align-items:flex-start">
    <h1 style="margin:0;font-size:88px;line-height:1;color:{CHEST}">curió</h1>
    <p style="margin:0;font-size:34px;line-height:1.35">Cada figura ganha voz.</p>
    <p style="margin:0;font-size:22px;line-height:1.5;color:{MUTE}">Funciona sem internet, sem conta e sem anúncios. O que você cadastrar fica neste aparelho.</p>
    {primario("Preparar o tablet", "Grade.dc.html")}
    <a href="Main.dc.html" style="font-size:20px;padding:12px 0">Experimentar antes</a>
  </div>
</div>"""
    return page("Boas-vindas", 1280, 800, corpo, bg="#FFFFFF")


def grade():
    opc = "".join(f'<button onClick="{{{{ o{i} }}}}" style="width:400px;text-align:left;padding:20px 24px;border-radius:20px;background:#fff;display:flex;flex-direction:column;gap:4px;{{{{ b{i} }}}}"><span style="font-size:26px;font-weight:700">{t}</span><span style="font-size:19px;color:{MUTE}">{s}</span></button>' for i, (t, s) in enumerate([("Começo · 9 figuras", "Poucas escolhas visíveis de cada vez."), ("Todas · 18 figuras", "Núcleo completo e três pastas.")]))
    cores = ["#FFF0B3", "#D7F0D3", "#D7F0D3", "#D7F0D3", "#FFF0B3", "#fff", "#D8E9FB", "#D7F0D3", "#D7F0D3", "#FFE2C6", "#FFF0B3", "#fff", "#FBDCE6", "#FBD5CF", "#FBDCE6", "#FBD5CF", "#D7F0D3", "#fff"]
    cel = "".join(f'<span style="height:112px;border-radius:12px;background:{c};{{{{ v{i} }}}}"></span>' for i, c in enumerate(cores))
    corpo = f"""<div style="display:flex;gap:56px;padding:64px">
  <div style="display:flex;flex-direction:column;gap:20px;width:400px">
    <h1 style="margin:0;font-size:40px;line-height:1.2">Quantas figuras no começo?</h1>
    <p style="margin:0;font-size:20px;line-height:1.5;color:{MUTE}">As posições não mudam. Ao liberar mais, as figuras aparecem nos espaços vazios.</p>
    {opc}
    <div style="padding-top:16px">{primario("Continuar", "Main.dc.html")}</div>
  </div>
  <div style="flex:1;align-self:flex-start;display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:10px;padding:20px;border-radius:28px;background:#fff;border:10px solid {INK}">{cel}</div>
</div>"""
    script = """state = { op: 0 };
renderVals() {
  const op = this.state.op, on = [1, 2, 3, 6, 7, 9, 13, 14, 5], out = {};
  for (let i = 0; i < 18; i++) out['v' + i] = (op === 1 || on.includes(i)) ? 'border:3px solid #575E6D' : 'visibility:hidden';
  [0, 1].forEach((i) => { out['o' + i] = () => this.setState({ op: i }); out['b' + i] = op === i ? 'border:5px solid #A4472A' : 'border:5px solid #C9CED6'; });
  return out;
}"""
    return page("Escolher grade", 1280, 800, corpo, script)


def portao():
    teclas = "".join(f'<button onClick="{{{{ k{n} }}}}" style="{BTN};height:76px;font-size:30px;font-weight:700;border:2px solid {LINE}">{n}</button>' for n in [1, 2, 3, 4, 5, 6, 7, 8, 9, 0])
    corpo = f"""<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">
  {lock_icon(56, INK)}
  <h1 style="margin:0;font-size:36px">Área do adulto</h1>
  <p style="margin:0;font-size:20px;color:{MUTE}">Digite o seu código</p>
  <div style="font-size:44px;letter-spacing:16px;height:56px">{{{{ pontos }}}}</div>
  <div style="display:grid;grid-template-columns:repeat(5, minmax(0, 1fr));gap:14px;width:520px">{teclas}</div>
  <div style="display:flex;gap:32px;font-size:20px"><a href="Main.dc.html" style="padding:12px">Voltar para a prancha</a><a href="Adulto.dc.html" style="padding:12px">Entrar</a></div>
</div>"""
    script = """state = { n: 0 };
renderVals() {
  const out = { pontos: '●'.repeat(this.state.n) + '○'.repeat(4 - this.state.n) };
  for (let i = 0; i < 10; i++) out['k' + i] = () => this.setState({ n: (this.state.n + 1) % 5 });
  return out;
}"""
    return page("Código do adulto", 1280, 800, corpo, script, bg="#FFFFFF")


def menu_lateral(ativo):
    itens = [("Início", "Adulto"), ("Prancha", "EditorPrancha"), ("Rotina", "Agenda"), ("Atividades", "Atividades"), ("Progresso", "Adulto"), ("Ajustes", "Adulto")]
    links = "".join(f'<a href="{h}.dc.html" style="display:block;padding:14px 18px;border-radius:14px;font-size:20px;color:{INK};{"background:#F4E4DF;font-weight:700" if n == ativo else ""}">{n}</a>' for n, h in itens)
    return f"""<nav style="width:230px;flex:none;background:#fff;border-right:2px solid {LINE};padding:24px 16px;display:flex;flex-direction:column;gap:6px">
  <div style="display:flex;align-items:center;gap:8px;padding-bottom:20px">{img("curio", 56)}<span style="font-size:30px;font-weight:700;color:{CHEST}">curió</span></div>
  {links}
  <a href="Main.dc.html" style="margin-top:auto;display:flex;align-items:center;justify-content:center;height:64px;border-radius:16px;background:{CHEST};color:#fff;font-size:20px;font-weight:700">Voltar à criança</a>
</nav>"""


CARD = f"background:#fff;border:2px solid {LINE};border-radius:20px;padding:24px;box-sizing:border-box"


def adulto():
    def atalho(h, i, t, s):
        return f'<a href="{h}" style="{CARD};display:flex;align-items:center;gap:16px;color:{INK}">{img(i, 84)}<span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:21px;font-weight:700">{t}</span><span style="font-size:17px;color:{MUTE}">{s}</span></span></a>'
    corpo = f"""<div style="display:flex;height:100%">{menu_lateral("Início")}
<main style="flex:1;padding:32px;display:flex;flex-direction:column;gap:24px">
  <h1 style="margin:0;font-size:32px">Olá! O que vamos preparar hoje?</h1>
  <div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:16px">
    {atalho("EditorBotao.dc.html", "mais", "Nova figura", "Foto, nome e voz")}
    {atalho("PrimeiroDepois.dc.html", "ir", "Primeiro e depois", "Preparar uma transição")}
    {atalho("Temporizador.dc.html", "curio-calmo", "Temporizador", "Avisar quando acaba")}
    {atalho("Agenda.dc.html", "escola", "Meu dia", "Montar a rotina")}
    {atalho("Calma.dc.html", "calmo", "Calma", "Sentimentos e ajuda")}
    {atalho("Dor.dc.html", "dor", "Onde dói?", "Mostrar no corpo")}
  </div>
  <div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:16px">
    <section style="{CARD};display:flex;flex-direction:column;gap:12px">
      <h2 style="margin:0;font-size:22px">Palavra da semana: MAIS</h2>
      <div style="display:flex;gap:20px;align-items:center">{img("mais", 120)}<p style="margin:0;font-size:19px;line-height:1.5">Mostre a figura enquanto fala: nas bolhas, no lanche, na música. Espere alguns segundos. Não peça para repetir.</p></div>
    </section>
    <section style="{CARD};display:flex;flex-direction:column;gap:12px">
      <h2 style="margin:0;font-size:22px">Cópia de segurança</h2>
      <p style="margin:0;font-size:19px;line-height:1.5">Suas figuras e vozes ficam só neste tablet. Guarde uma cópia em outro lugar.</p>
      <p style="margin:0;font-size:17px;color:{MUTE}">Última cópia: [DATA]</p>
      <button style="align-self:flex-start;height:56px;padding:0 28px;border-radius:14px;background:#fff;border:3px solid {CHEST};font-size:19px;font-weight:700">Salvar cópia</button>
    </section>
  </div>
</main></div>"""
    return page("Início do adulto", 1280, 800, corpo)


def editor_prancha():
    itens = [("eu", "eu", 1), ("quero", "quero", 1), ("comer", "comer", 1), ("beber", "beber", 1), ("mamãe", "mamae", 1), ("comidas", "comidas", 1),
             ("mais", "mais", 1), ("ajuda", "ajuda", 1), ("brincar", "brincar", 0), ("banheiro", "banheiro", 1), ("papai", "papai", 1), ("brinquedos", "brinquedos", 1),
             ("sim", "sim", 0), ("não", "nao", 1), ("acabou", "acabou", 1), ("parar", "parar", 0), ("dormir", "dormir", 0), ("sentir", "sentimentos", 1)]
    dados = [[n, IMG[i], v] for n, i, v in itens]
    corpo = f"""<div style="display:flex;height:100%">{menu_lateral("Prancha")}
<main style="flex:1;padding:28px;display:flex;flex-direction:column;gap:18px">
  <div style="display:flex;align-items:center;justify-content:space-between">
    <h1 style="margin:0;font-size:30px">Prancha inicial</h1>
    <a href="EditorBotao.dc.html" style="display:flex;align-items:center;height:56px;padding:0 28px;border-radius:14px;background:{CHEST};color:#fff;font-size:19px;font-weight:700">Nova figura</a>
  </div>
  <p style="margin:0;font-size:19px;color:{MUTE}">Toque para mostrar ou esconder. A figura escondida guarda o lugar. <b style="color:{INK}">{{{{ total }}}}</b></p>
  <div style="display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:12px">
    <sc-for list="{{{{ itens }}}}" as="i" hint-placeholder-count="18">
      <button aria-label="{{{{ i.acao }}}}" onClick="{{{{ i.tocar }}}}" style="{{{{ i.estilo }}}}">
        <img src="{{{{ i.img }}}}" alt="" width="96" height="96" style="{{{{ i.figura }}}}">
        <span style="font-size:18px;font-weight:700">{{{{ i.nome }}}}</span>
        <span style="font-size:15px;color:{MUTE}">{{{{ i.situacao }}}}</span>
      </button>
    </sc-for>
  </div>
</main></div>"""
    script = f"""state = {{ v: null }};
renderVals() {{
  const D = {json.dumps(dados, ensure_ascii=False)};
  const v = this.state.v ?? D.map((d) => !!d[2]);
  return {{
    total: v.filter(Boolean).length + ' de ' + D.length + ' visíveis',
    itens: D.map((d, k) => ({{
      nome: d[0], img: d[1], situacao: v[k] ? 'visível' : 'escondida',
      acao: (v[k] ? 'Esconder ' : 'Mostrar ') + d[0],
      figura: v[k] ? 'opacity:1' : 'opacity:.25',
      estilo: 'height:182px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;' + (v[k] ? 'background:#fff;border:3px solid #575E6D' : 'background:#E3E7EC;border:3px dashed #8A8F9B'),
      tocar: () => this.setState({{ v: v.map((x, j) => j === k ? !x : x) }})
    }}))
  }};
}}"""
    return page("Editor de prancha", 1280, 800, corpo, script)


def editor_botao():
    campo = f"height:56px;border:2px solid #8A8F9B;border-radius:12px;padding:0 16px;font-size:22px;font-family:inherit;color:{INK}"
    sec = f"height:56px;padding:0 22px;border-radius:14px;background:#fff;border:2px solid {INK};font-size:18px;font-weight:700"
    amostras = "".join(f'<button aria-label="{n}" style="width:54px;height:54px;border-radius:14px;background:{bg};border:{6 if n == "Substantivo" else 3}px solid {INK if n == "Substantivo" else bd}"></button>' for n, (bg, bd) in [(k.capitalize(), v) for k, v in CLASSES.items() if k != "pasta"])
    corpo = f"""<div style="display:flex;height:100%">{menu_lateral("Prancha")}
<main style="flex:1;padding:32px;display:flex;gap:40px">
  <div style="flex:1;display:flex;flex-direction:column;gap:20px">
    <h1 style="margin:0;font-size:30px">Nova figura</h1>
    <div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:18px;font-weight:700">Imagem</span>
      <div style="display:flex;gap:12px"><button style="{sec}">Tirar foto</button><button style="{sec}">Galeria</button><button style="{sec}">Buscar desenho</button></div></div>
    <label style="display:flex;flex-direction:column;gap:8px;font-size:18px;font-weight:700">Nome que aparece<input value="pão de queijo" style="{campo}"></label>
    <label style="display:flex;flex-direction:column;gap:8px;font-size:18px;font-weight:700">Como a voz deve falar<input value="pão de queijo" style="{campo}"></label>
    <div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:18px;font-weight:700">Voz</span>
      <div style="display:flex;gap:12px"><button style="{sec}">Ouvir voz do tablet</button><button style="{sec};border-color:{CHEST};background:#F4E4DF">Gravar a minha voz</button></div></div>
    <div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:18px;font-weight:700">Cor: Substantivo</span><div style="display:flex;gap:10px">{amostras}</div></div>
  </div>
  <div style="width:320px;display:flex;flex-direction:column;align-items:center;gap:20px;padding-top:56px">
    <span style="font-size:18px;color:{MUTE}">Como a criança vai ver</span>
    <div style="width:260px;height:260px;border-radius:28px;background:{CLASSES['substantivo'][0]};border:5px solid {CLASSES['substantivo'][1]};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">{img("pao-de-queijo", 170, "pão de queijo")}<span style="font-size:26px;font-weight:700">PÃO DE QUEIJO</span></div>
    {primario("Salvar", "EditorPrancha.dc.html")}
    <a href="EditorPrancha.dc.html" style="font-size:19px;padding:10px">Cancelar</a>
  </div>
</main></div>"""
    return page("Editor de figura", 1280, 800, corpo)


def identidade():
    def sw(cor, nome):
        return f'<div style="display:flex;flex-direction:column;gap:6px;width:112px"><span style="height:72px;border-radius:16px;background:{cor};border:2px solid {LINE}"></span><span style="font-size:15px">{nome}</span><span style="font-size:13px;color:{MUTE}">{cor}</span></div>'
    marca = "".join(sw(c, n) for c, n in [(CHEST, "Castanho: falar"), (INK, "Tinta: foco"), (BG, "Névoa: fundo"), ("#FFFFFF", "Branco")])
    classes = "".join(f'<div style="display:flex;align-items:center;justify-content:center;width:150px;height:60px;border-radius:14px;background:{bg};border:4px solid {bd};font-size:17px;font-weight:700">{n}</div>' for n, (bg, bd) in zip(["Pessoas", "Ações", "Descrever", "Coisas", "Social", "Perguntas", "Não / parar", "Pastas"], CLASSES.values()))
    figs = "".join(img(n, 104, n) for n in ["eu", "quero", "comer", "beber", "brincar", "banheiro", "dormir", "mamae", "papai", "feliz", "triste", "bravo", "agua", "banana", "pao-de-queijo", "arroz", "dinossauro", "carrinho", "bolhas", "escola", "parque", "banho", "fone", "cantinho"])
    corpo = f"""<div style="padding:40px;display:flex;flex-direction:column;gap:24px">
  <div style="display:flex;align-items:center;gap:24px">{img("curio", 150, "Curió")}{img("curio-cantando", 150, "Curió cantando")}{img("curio-calmo", 150, "Curió calmo")}
    <div><h1 style="margin:0;font-size:56px;color:{CHEST}">curió</h1><p style="margin:0;font-size:22px">Cada figura ganha voz.</p></div></div>
  <div style="display:flex;gap:40px;align-items:flex-start"><div style="display:flex;gap:12px">{marca}</div>
    <p style="margin:0;font-size:19px;line-height:1.6;width:620px">Fonte Andika, feita para quem está aprendendo a ler. Rótulos em caixa alta por padrão. Um desenho por figura, contorno escuro de mesma espessura, sem degradê. O mascote nunca aparece por cima da prancha.</p></div>
  <div style="display:grid;grid-template-columns:repeat(8, 150px);gap:0 4px">{classes}</div>
  <div style="display:grid;grid-template-columns:repeat(12, 104px);gap:14px;background:#fff;border-radius:24px;padding:20px 0;justify-content:center">{figs}</div>
</div>"""
    return page("Identidade visual", 1520, 800, corpo)


TELAS = {
    "Main": (lambda: board("Prancha principal"), 1280, 800, "1 · Prancha principal", True),
    "Comidas": (lambda: board("Pasta Comidas", pagina="comidas", inicial=[["quero", "quero"], ["comer", "comer"]]), 1280, 800, "2 · Pasta: comidas", True),
    "Comeco": (lambda: board("Começo com nove figuras", visiveis="começo"), 1280, 800, "3 · Começo: 9 figuras", True),
    "Frase": (frase_cheia, 1280, 800, "4 · Frase em tela cheia", True),
    "Sentir": (lambda: board("Pasta Sentimentos", pagina="sentir"), 1280, 800, "5 · Pasta: sentir", True),
    "Retrato": (lambda: board("Prancha em retrato", retrato=True), 800, 1280, "6 · Retrato", True),
    "MenuAtividades": (menu_atividades, 1280, 800, "6b · Menu de atividades", True),
    "PrimeiroDepois": (primeiro_depois, 1280, 800, "7 · Primeiro e depois", True),
    "Agenda": (agenda, 1280, 800, "8 · Meu dia", True),
    "Temporizador": (temporizador, 1280, 800, "9 · Temporizador", True),
    "Calma": (calma, 1280, 800, "10 · Sentimentos e calma", True),
    "Dor": (dor, 1280, 800, "11 · Onde dói", True),
    "Atividades": (atividades, 1280, 800, "12 · Atividades", True),
    "Cade": (cade, 1280, 800, "13 · Cadê?", True),
    "Repetir": (repetir, 1280, 800, "14 · Canta comigo", True),
    "BoasVindas": (boas_vindas, 1280, 800, "15 · Boas-vindas", True),
    "Grade": (grade, 1280, 800, "16 · Escolher grade", True),
    "Portao": (portao, 1280, 800, "17 · Código do adulto", True),
    "Adulto": (adulto, 1280, 800, "18 · Início do adulto", True),
    "EditorPrancha": (editor_prancha, 1280, 800, "19 · Editor de prancha", True),
    "EditorBotao": (editor_botao, 1280, 800, "20 · Nova figura", True),
    "Identidade": (identidade, 1520, 800, "Identidade visual", False),
}

LINHAS = [
    ("Comunicar", ["Main", "Comidas", "Comeco", "Frase"]),
    ("Mais da prancha", ["Sentir", "Retrato", "Identidade"]),
    ("Rotina e autorregulação", ["MenuAtividades", "PrimeiroDepois", "Agenda", "Temporizador", "Calma", "Dor"]),
    ("Brincar e treinar a fala", ["Atividades", "Cade", "Repetir"]),
    ("Primeiro acesso e área do adulto", ["BoasVindas", "Grade", "Portao", "Adulto", "EditorPrancha", "EditorBotao"]),
]


def canvas():
    boards, notes, order, y = {}, {}, [], 0
    for n, (titulo, nomes) in enumerate(LINHAS):
        x, alt = 0, 0
        for nome in nomes:
            _, w, h, t, inter = TELAS[nome]
            b = {"x": x, "y": y, "w": w, "h": h, "title": t, "radius": 24}
            if inter:
                b["is_interactive"] = True
            boards[f"{nome}.dc.html"] = b
            order.append(f"{nome}.dc.html")
            x += w + 80
            alt = max(alt, h)
        notes[f"t{n}"] = {"x": 0, "y": y - 240, "text": titulo, "kind": "title1", "maxW": x - 80}
        y += alt + 360
    return {"v": 3, "createdOnFiles": {"v": 1, "at": "2026-12-07T12:00:00Z"}, "title": "Curió Mockups",
            "launch": {"view": "canvas"}, "pages": [], "boards": boards, "order": order, "notes": notes, "designSystems": []}


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1]) / "project"
    out.mkdir(parents=True, exist_ok=True)
    for nome, (fn, *_) in TELAS.items():
        (out / f"{nome}.dc.html").write_text(fn(), encoding="utf-8")
    (out / "canvas.json").write_text(json.dumps(canvas(), ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(TELAS), "telas em", out)
