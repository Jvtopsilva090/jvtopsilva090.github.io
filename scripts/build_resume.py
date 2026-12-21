"""Gera currículo público e códigos QR das redes a partir de dados revisados."""
from ctypes import CDLL, Structure, POINTER, c_int, c_ubyte, c_char_p
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
class QR(Structure):
    _fields_ = [("version", c_int), ("width", c_int), ("data", POINTER(c_ubyte))]
lib = CDLL("libqrencode.so.4")
lib.QRcode_encodeString8bit.argtypes = [c_char_p, c_int, c_int]
lib.QRcode_encodeString8bit.restype = POINTER(QR)
lib.QRcode_free.argtypes = [POINTER(QR)]
def matrix(url):
    p = lib.QRcode_encodeString8bit(url.encode(), 0, 1)
    if not p: raise RuntimeError("Falha ao gerar QR")
    q = p.contents
    result = [[bool(q.data[y*q.width+x] & 1) for x in range(q.width)] for y in range(q.width)]
    lib.QRcode_free(p)
    return result
socials = {
    "github": "https://github.com/Jvtopsilva090",
    "linkedin": "https://www.linkedin.com/in/jo%C3%A3o-vitor-ferreira-da-silva-5593ab224",
    "instagram": "https://www.instagram.com/jv_shelby_0901"
}
codes = {}
for name, url in socials.items():
    m = matrix(url)
    codes[name] = m
    n = len(m) + 8
    d = "".join(f"M{x+4} {y+4}h1v1h-1z" for y,row in enumerate(m) for x,v in enumerate(row) if v)
    (ASSETS / f"qr-{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="white"/><path d="{d}" fill="black"/></svg>')
c = canvas.Canvas(str(ASSETS / "Joao_Vitor_Curriculo.pdf"), pagesize=A4)
c.setTitle("João Vitor Ferreira da Silva | Currículo")
c.setAuthor("João Vitor Ferreira da Silva")
W,H=A4
ink="#182338"; muted="#48576b"; accent="#245c9d"
def txt(x,y,s,size=10,color=ink,font="Helvetica"):
    c.setFillColor(HexColor(color));c.setFont(font,size);c.drawString(x,y,s)
def para(x,y,s,width=500,size=11,leading=17):
    for line in simpleSplit(s,"Helvetica",size,width):
        txt(x,y,line,size,muted);y-=leading
    return y
def section(y,title):
    txt(38,y,title.upper(),11,accent,"Helvetica-Bold")
    c.setStrokeColor(HexColor("#d5deea"));c.line(38,y-6,W-38,y-6)
    return y-28
def link(x,y,label,url):
    txt(x,y,label,9,accent);c.linkURL(url,(x,y-2,x+c.stringWidth(label,"Helvetica",9),y+10),relative=0)
c.setFillColor(HexColor("#eef4fb"));c.rect(0,H-122,W,122,fill=1,stroke=0)
txt(38,H-44,"João Vitor Ferreira da Silva",24,ink,"Helvetica-Bold")
txt(38,H-66,"Desenvolvimento de software | Suporte técnico N1",11,accent,"Helvetica-Bold")
txt(38,H-86,"Goiânia, GO",10,muted)
link(38,H-104,"GitHub",socials["github"]);link(91,H-104,"LinkedIn",socials["linkedin"])
link(153,H-104,"E-mail","mailto:jvtopdasilvinha0901@gmail.com")
link(207,H-104,"Portfólio","https://jvtopsilva090.github.io/")
m=codes["github"];n=len(m)+8;scale=66/n;ox=W-105;oy=H-108
c.setFillColor(HexColor("#ffffff"));c.rect(ox,oy,66,66,fill=1,stroke=0)
c.setFillColor(HexColor("#000000"))
for y,row in enumerate(m):
    for x,v in enumerate(row):
        if v:c.rect(ox+(x+4)*scale,oy+(n-y-5)*scale,scale,scale,fill=1,stroke=0)
txt(ox+14,oy-10,"GitHub",8,muted)
c.linkURL(socials["github"],(ox,oy,ox+66,oy+66),relative=0)
y=H-150
y=section(y,"Perfil profissional")
y=para(38,y,"Tecnólogo em Análise e Desenvolvimento de Sistemas pela PUC Goiás. Experiência em atendimento ao cliente e acompanhamento de demandas de modelagem CAD 3D. Projetos de software com APIs REST, bancos de dados e testes de endpoints.")
y=section(y-14,"Experiência")
txt(38,y,"Designer de joias 3D",12,ink,"Helvetica-Bold");y-=18
y=para(38,y,"Atendimento a clientes, levantamento de requisitos para peças personalizadas e revisão de modelos CAD conforme o retorno recebido.")
y=section(y-14,"Projetos")
for title,desc in [
 ("APIs REST","Java, Spring Boot, JWT, PostgreSQL e Postman. CRUD, autenticação, integração com banco e testes de endpoints."),
 ("Sistema de gestão hoteleira","Java, Spring Boot, JavaFX e SQLite. Cadastro de clientes, gestão de quartos e hospedagens e emissão de relatórios."),
 ("TechStore","Estudo acadêmico em equipe na PUC Goiás. Proposta de migração de monólito para microsserviços."),
 ("J.V. Simulados","Aplicativo de estudos para Android e Windows com simulados, histórico e revisão de questões.")]:
    txt(38,y,title,11,ink,"Helvetica-Bold");y-=15;y=para(38,y,desc);y-=12
y=section(y-5,"Formação")
y=para(38,y,"Análise e Desenvolvimento de Sistemas - PUC Goiás, 2026. Reconhecimento de Mérito Acadêmico (2026.1).")
y=section(y-13,"Tecnologias")
y=para(38,y,"Java, Spring Boot, APIs REST, JWT, SQL, PostgreSQL, SQLite, JavaFX, Flutter, Dart, Docker, Git, GitHub, Postman, Windows e Linux.")
assert y>32, y
c.showPage();c.save()
