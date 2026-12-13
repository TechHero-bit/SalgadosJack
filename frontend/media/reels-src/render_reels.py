"""Gera um vídeo vertical (9:16) próprio para cada produto do cardápio.

Uso (a partir da pasta frontend/):
    python media/reels-src/render_reels.py            # todos os produtos
    python media/reels-src/render_reels.py kibe ...   # só os ids informados

Entradas por produto (id = campo `id` em src/data/products.ts), geradas pelo GPT
a partir do BRIEF-cenas-mesa.md:
    media/reels-src/cena/<id>-cena.png    cena completa (prato na mesa do bar/festa)
    media/reels-src/cena/<id>-fundo.png   a mesma cena sem o prato
    media/reels-src/cena/<id>-prato.png   só o prato, com fundo transparente
Produtos com pasta media/reels-src/cinematico/<id>/ usam render_cinematic.py.
Saída:
    public/assets/reels/<id>.mp4          H.264, 720x1280, 30 fps, sem áudio

O vídeo simula uma câmera 3D andando em direção ao prato: fundo e prato são
camadas separadas que se movem em velocidades diferentes (parallax), o fundo
perde o foco aos poucos, sobe vapor dos salgados e luzes desfocadas passam na
frente. Começa e termina no escuro para repetir em loop sem corte seco.
Nome e preço ficam na interface do site, não no vídeo.
Sem as camadas, usa só a cena completa (ou a foto do cardápio) com aproximação lenta.
"""

from __future__ import annotations

import math
import os
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FRONTEND = Path(__file__).resolve().parents[2]
PRODUCTS_TS = FRONTEND / "src" / "data" / "products.ts"
PUBLIC = FRONTEND / "public"
SCENE_DIR = Path(__file__).resolve().parent / "cena"
OUT_DIR = PUBLIC / "assets" / "reels"

W, H = 720, 1280
FPS = 30
DURATION = 8.0
FADE_IN, FADE_OUT = 0.4, 0.55

# Movimento de câmera (ao longo do vídeo, com aceleração suave)
ZOOM_END = 0.17          # aproximação total do prato
TRUCK_X = 26.0           # deslocamento lateral do prato (px, de +X a -X)
RISE_Y = 14.0            # o prato sobe um pouco na tela
BG_DEPTH = 0.35          # o fundo anda 35% do que o prato anda
ORB_DEPTH = 1.9          # luzes na frente andam mais que o prato
BG_BLUR_START, BG_BLUR_END = 1.0, 6.0
BASE_ZOOM = 1.05         # folga para o fundo não mostrar borda ao andar
PLATE_FILL = 0.84        # largura do prato em relação à tela
FOCUS_Y = 0.36           # altura do centro do prato na tela (o texto do site fica embaixo)
TOP_EXTEND = 0.30        # quanto o fundo é estendido para cima (fração da altura)
BOTTOM_EXTEND = 0.25     # e para baixo (mesa espelhada; fica sob o texto do site)

SWEET_HINTS = ("churros", "doce")


def ease(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * t)


def load_products() -> list[tuple[str, str]]:
    text = PRODUCTS_TS.read_text(encoding="utf-8")
    pairs = re.findall(r"id: '([a-z0-9-]+)',(?:(?!\n  \}).)*?\n    image: '([^']+)'", text, re.S)
    if not pairs:
        sys.exit("Nenhum produto encontrado em products.ts")
    return pairs


# ---------------------------------------------------------------- câmera


class Camera:
    """Mapeia a cena (canvas da imagem gerada) para a tela, com zoom por camada."""

    def __init__(self, canvas_w: int, canvas_h: int, focus: tuple[float, float],
                 plate_w: float | None = None):
        cover = max(W / canvas_w, H / canvas_h)
        if plate_w:
            # enquadra o prato com ~PLATE_FILL da largura da tela, sem sobrar borda vazia
            self.k0 = max(cover * BASE_ZOOM, min(W * PLATE_FILL / plate_w, cover * 1.6))
        else:
            self.k0 = cover * BASE_ZOOM
        self.cw, self.ch = canvas_w, canvas_h
        sw, sh = canvas_w * self.k0, canvas_h * self.k0
        self.ox = min(max(W / 2 - focus[0] * self.k0, W - sw), 0)
        self.oy = min(max(H * FOCUS_Y - focus[1] * self.k0, H - sh), 0)
        # ponto da tela em torno do qual a câmera aproxima (o centro do prato)
        self.px = focus[0] * self.k0 + self.ox
        self.py = focus[1] * self.k0 + self.oy

    def mapping(self, p: float, depth: float, cover: bool) -> tuple[float, float, float]:
        """Escala e translação finais (canvas -> tela) da camada no instante p.

        Com cover=True a translação é limitada depois do zoom e do deslocamento,
        para a camada nunca deixar borda vazia na tela.
        """
        zoom = 1 + ZOOM_END * depth * p
        k = self.k0 * zoom
        ox = (self.ox - self.px) * zoom + self.px + TRUCK_X * depth * (1 - 2 * p)
        oy = (self.oy - self.py) * zoom + self.py - RISE_Y * depth * p
        if cover:
            ox = min(max(ox, W - self.cw * k), 0)
            oy = min(max(oy, H - self.ch * k), 0)
        return k, ox, oy

    def affine(self, p: float, depth: float, cover: bool = False) -> tuple[float, ...]:
        """Coeficientes de Image.transform (tela -> canvas) para a camada."""
        k, ox, oy = self.mapping(p, depth, cover)
        return (1 / k, 0, -ox / k, 0, 1 / k, -oy / k)

    def to_screen(self, x: float, y: float, p: float, depth: float, cover: bool = False) -> tuple[float, float]:
        k, ox, oy = self.mapping(p, depth, cover)
        return x * k + ox, y * k + oy


def warp(img: Image.Image, coeffs: tuple[float, ...]) -> Image.Image:
    # as camadas já estão pré-escaladas para a tela (escala ~1), então bilinear basta
    return img.transform((W, H), Image.AFFINE, coeffs, Image.BILINEAR)


# ---------------------------------------------------------------- camadas


def extend_top(img: Image.Image, px: int) -> Image.Image:
    """Estende a imagem para cima com o próprio ambiente espelhado e bem desfocado.

    As cenas do GPT deixam o prato no alto, com pouca cena acima dele; o topo é só
    luz desfocada do salão, então o espelho desfocado passa como continuação dela.
    """
    w, h = img.size
    band = img.crop((0, 0, w, min(px, h))).transpose(Image.FLIP_TOP_BOTTOM)
    band = band.resize((w, px)).filter(ImageFilter.GaussianBlur(16))
    out = Image.new(img.mode, (w, h + px))
    out.paste(band, (0, 0))
    out.paste(img, (0, px))
    # costura suave entre o espelho e a imagem original
    seam = 90
    grad = Image.linear_gradient("L").resize((w, seam))  # 0 em cima -> 255 embaixo
    mask = Image.new("L", out.size, 0)
    mask.paste(grad, (0, px - seam // 2))
    mask.paste(255, (0, px + seam // 2, w, h + px))
    base = out.copy()
    base.paste(band.resize((w, px + seam // 2)), (0, 0))
    out = Image.composite(out, base, mask)
    # escurece o topo, que fica sob os controles do site
    dark = Image.linear_gradient("L").resize((w, h + px)).point(lambda v: int(150 + 105 * min(1, v / 255 * 3.2)))
    if img.mode == "RGB":
        out = Image.composite(out, Image.new("RGB", out.size, 0), dark)
    return out


def extend_bottom(img: Image.Image, px: int) -> Image.Image:
    """Continua a mesa para baixo espelhando a faixa de baixo (fica sob o texto do site)."""
    w, h = img.size
    band = img.crop((0, h - px, w, h)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(3))
    out = Image.new(img.mode, (w, h + px))
    out.paste(img, (0, 0))
    out.paste(band, (0, h))
    return out


def solid_bbox(alpha: Image.Image) -> tuple[int, int, int, int] | None:
    """Caixa da parte realmente opaca (ignora bordas semitransparentes)."""
    return alpha.point(lambda v: 255 if v > 128 else 0).getbbox()


def plate_layer(fundo: Image.Image, prato: Image.Image) -> tuple[Image.Image, tuple[float, float], float]:
    """Põe o prato no canvas do fundo (com sombra) e devolve RGBa pré-multiplicado."""
    cw, ch = fundo.size
    # o recorte do GPT deixa um resíduo de alfa quase invisível espalhado: zera esse ruído
    prato = prato.copy()
    prato.putalpha(prato.getchannel("A").point(lambda v: 0 if v < 24 else v))
    alpha = prato.getchannel("A")
    bbox = solid_bbox(alpha)
    if bbox is None:
        raise ValueError("prato sem área visível (alfa vazio)")
    if prato.size == fundo.size:
        canvas = prato
    else:
        # recorte num tamanho diferente: centraliza o prato a ~40% da altura com 80% da largura
        cut = prato.crop(bbox)
        center_y = ch * 0.40
        max_h = 2 * min(center_y, ch - center_y) * 0.9
        scale = min(cw * 0.80 / cut.width, max_h / cut.height)
        cut = cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS)
        canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        # alpha_composite (não paste com máscara, que aplicaria o alfa duas vezes)
        canvas.alpha_composite(cut, (round((cw - cut.width) / 2), round(center_y - cut.height / 2)))
    alpha = canvas.getchannel("A")
    bbox = solid_bbox(alpha)
    if bbox is None:
        raise ValueError("prato sem área opaca depois de posicionado")
    plate_w = bbox[2] - bbox[0]

    # sombra de contato: o próprio contorno do prato, desfocado e um pouco abaixo
    shadow_a = alpha.filter(ImageFilter.GaussianBlur(plate_w * 0.035))
    shadow_a = shadow_a.transform(shadow_a.size, Image.AFFINE, (1, 0, 0, 0, 1, -plate_w * 0.025))
    shadow_a = shadow_a.point(lambda v: int(v * 0.6))
    shadow = Image.new("RGBA", canvas.size, (12, 6, 2, 0))
    shadow.putalpha(shadow_a)
    layer = Image.alpha_composite(shadow, canvas)
    focus = ((bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2)
    return layer.convert("RGBa"), focus, plate_w


def soft_sprite(w: int, h: int, draw_fn, blur: float) -> np.ndarray:
    img = Image.new("L", (w, h), 0)
    draw_fn(ImageDraw.Draw(img))
    img = img.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(img, dtype=np.float32) / 255


class Steam:
    """Fios de vapor subindo do prato (desenhados, desfocados e animados)."""

    def __init__(self, seed: int, plate_w_screen: float):
        rng = np.random.default_rng(seed)
        self.wisps = []
        for i in range(6):
            w, h = 130, 340
            amp, freq, phase = rng.uniform(10, 26), rng.uniform(1.2, 2.2), rng.uniform(0, 6.28)
            pts = [
                (w / 2 + amp * math.sin(freq * y / h * 6.28 + phase) * (y / h), h - y)
                for y in range(0, h, 8)
            ]
            width = int(rng.uniform(16, 26))
            sprite = soft_sprite(w, h, lambda d: d.line(pts, fill=255, width=width), blur=9)
            # some no topo e na base
            ramp = np.clip(np.sin(np.linspace(0, math.pi, h, dtype=np.float32)), 0, 1) ** 1.5
            self.wisps.append({
                "sprite": sprite * ramp[:, None],
                "x": rng.uniform(-0.28, 0.28) * plate_w_screen,
                "speed": rng.uniform(55, 85),
                "offset": rng.uniform(0, 1),
                "sway": rng.uniform(6, 14),
                "strength": rng.uniform(0.30, 0.45),
            })

    def apply(self, frame: np.ndarray, t: float, origin: tuple[float, float], zoom: float) -> None:
        for wsp in self.wisps:
            sp = wsp["sprite"]
            h, w = sp.shape
            cycle = (t * wsp["speed"] / h + wsp["offset"]) % 1.0
            life = math.sin(math.pi * cycle)  # nasce, sobe e some
            x0 = int(origin[0] + wsp["x"] * zoom - w / 2 + wsp["sway"] * math.sin(t * 1.3 + wsp["offset"] * 6))
            y0 = int(origin[1] - h * 1.05 - cycle * 110)
            xs, ys = max(x0, 0), max(y0, 0)
            xe, ye = min(x0 + w, W), min(y0 + h, H)
            if xs >= xe or ys >= ye:
                continue
            a = sp[ys - y0:ye - y0, xs - x0:xe - x0, None] * (wsp["strength"] * life)
            region = frame[ys:ye, xs:xe]
            region += (np.float32(238) - region) * a


class Orbs:
    """Luzes quentes desfocadas bem perto da lente, que passam na frente (parallax forte)."""

    def __init__(self, seed: int):
        rng = np.random.default_rng(seed + 7)
        self.items = []
        for _ in range(4):
            r = int(rng.uniform(60, 120))
            size = r * 2 + 80
            sprite = soft_sprite(size, size, lambda d: d.ellipse((40, 40, 40 + 2 * r, 40 + 2 * r), fill=255), blur=r * 0.35)
            side = rng.choice([-1, 1])
            self.items.append({
                "sprite": sprite,
                "x": W / 2 + side * rng.uniform(0.38, 0.55) * W,
                "y": rng.uniform(0.08, 0.75) * H,
                "strength": rng.uniform(0.07, 0.13),
                "color": np.array([255, rng.uniform(170, 205), rng.uniform(90, 130)], dtype=np.float32),
            })

    def apply(self, frame: np.ndarray, p: float) -> None:
        for orb in self.items:
            sp = orb["sprite"]
            h, w = sp.shape
            x0 = int(orb["x"] + TRUCK_X * ORB_DEPTH * (1 - 2 * p) * 2.2 - w / 2)
            y0 = int(orb["y"] - RISE_Y * ORB_DEPTH * p - h / 2)
            xs, ys = max(x0, 0), max(y0, 0)
            xe, ye = min(x0 + w, W), min(y0 + h, H)
            if xs >= xe or ys >= ye:
                continue
            a = sp[ys - y0:ye - y0, xs - x0:xe - x0, None] * orb["strength"]
            region = frame[ys:ye, xs:xe]
            region += (orb["color"] - region) * a  # tela clareando, como luz na lente


def vignette() -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.42) / (H * 0.75)) ** 2)
    return np.clip(1.08 - 0.55 * d ** 2, 0.45, 1.05)[..., None]


# ---------------------------------------------------------------- render


def encoder(out: Path, crf: int = 23) -> subprocess.Popen:
    # RGB -> YUV com a matriz BT.709 e as tags de cor, para o navegador não deslocar os tons
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        # setparams grava as tags no próprio quadro; só -color_trc/-color_primaries saíam "unknown"
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,"
               "setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv",
        "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-profile:v", "high",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-an", str(out),
    ]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def render_product(pid: str, image_rel: str) -> Path:
    # produtos com versão cinematográfica (media/reels-src/cinematico/<id>/) usam aquele roteiro
    import render_cinematic

    if render_cinematic.has_cinematic(pid):
        return render_cinematic.render(pid)

    cena_p, fundo_p, prato_p = (SCENE_DIR / f"{pid}-{n}.png" for n in ("cena", "fundo", "prato"))
    layered = fundo_p.exists() and prato_p.exists()
    seed = sum(map(ord, pid))
    vig = vignette()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / f"{pid}.mp4"
    total = int(DURATION * FPS)

    if layered:
        fundo = Image.open(fundo_p).convert("RGB")
        prato = Image.open(prato_p).convert("RGBA")
        same_canvas = prato.size == fundo.size  # recorte no mesmo enquadramento da cena
        ext = round(fundo.height * TOP_EXTEND)
        fundo = extend_bottom(extend_top(fundo, ext), round(fundo.height * BOTTOM_EXTEND))
        if same_canvas:
            padded = Image.new("RGBA", fundo.size, (0, 0, 0, 0))  # mesmo canvas estendido
            padded.paste(prato, (0, ext))
            prato = padded
        plate, focus, plate_w = plate_layer(fundo, prato)
        # pré-escala as camadas para o tamanho de tela: cada quadro fica bem mais barato
        k = Camera(*fundo.size, focus, plate_w).k0
        size = (round(fundo.width * k), round(fundo.height * k))
        fundo = fundo.resize(size, Image.LANCZOS)
        plate = plate.resize(size, Image.LANCZOS)
        focus, plate_w = (focus[0] * k, focus[1] * k), plate_w * k
        cam = Camera(*fundo.size, focus, plate_w)
        bg_soft = fundo.filter(ImageFilter.GaussianBlur(BG_BLUR_START))
        bg_blur = fundo.filter(ImageFilter.GaussianBlur(BG_BLUR_END))
        steam = None if any(h in pid for h in SWEET_HINTS) else Steam(seed, plate_w * cam.k0)
        orbs = Orbs(seed)
        mode = "camadas"
    else:
        src = cena_p if cena_p.exists() else PUBLIC / image_rel.lstrip("/")
        flat = Image.open(src).convert("RGB")
        cam = Camera(*flat.size, (flat.width / 2, flat.height * 0.42))
        mode = "cena inteira" if cena_p.exists() else "so foto"

    def make_frame(t: float) -> bytes:
        p = ease(t / DURATION)
        if layered:
            bg = Image.blend(bg_soft, bg_blur, ease(t / (DURATION * 0.8)))
            frame = np.asarray(warp(bg, cam.affine(p, BG_DEPTH, cover=True)), dtype=np.float32)
            # camada pré-multiplicada (RGBa): cor já vem multiplicada pelo alfa
            pl_arr = np.asarray(warp(plate, cam.affine(p, 1.0)), dtype=np.float32)
            frame = frame * (1 - pl_arr[..., 3:4] / 255) + pl_arr[..., :3]
            if steam:
                fx, fy = cam.to_screen(*focus, p, 1.0)
                steam.apply(frame, t, (fx, fy), 1 + ZOOM_END * p)
            orbs.apply(frame, p)
        else:
            frame = np.asarray(warp(flat, cam.affine(p, 0.9, cover=True)), dtype=np.float32)
        frame *= vig
        fade = min(ease(t / FADE_IN), ease((DURATION - t) / FADE_OUT))
        return np.clip(frame * fade, 0, 255).astype(np.uint8).tobytes()

    proc = encoder(out)
    try:
        for i in range(total):
            proc.stdin.write(make_frame(i / FPS))
    finally:
        proc.stdin.close()
        code = proc.wait()
    if code != 0:
        raise RuntimeError(f"ffmpeg falhou em {pid}")
    print(f"ok  {pid:28s} ({mode})  {out.stat().st_size / 1e6:.2f} MB", flush=True)
    return out


def main() -> None:
    wanted = set(sys.argv[1:])
    products = [p for p in load_products() if not wanted or p[0] in wanted]
    missing = wanted - {p[0] for p in products}
    if missing:
        sys.exit(f"ids não encontrados em products.ts: {', '.join(sorted(missing))}")
    workers = max(1, min(len(products), (os.cpu_count() or 2) - 1))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for future in [pool.submit(render_product, pid, image) for pid, image in products]:
            future.result()


if __name__ == "__main__":
    main()
