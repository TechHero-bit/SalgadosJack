"""Vídeo cinematográfico de um produto: plano de cima girando + macro com trilho lateral.

Uso (a partir da pasta frontend/):
    python media/reels-src/render_cinematic.py coxinha-frango

Entradas, geradas pelo GPT (veja BRIEF-coxinha-cinematico.md), em
media/reels-src/cinematico/<id>/:
    overhead.png        tábua vista exatamente de cima (90°)
    macro-fundo.png     fundo do close (bar desfocado), sem o salgado
    macro-salgado.png   o salgado do close, recortado com fundo transparente
                        (a coxinha-frango usa o nome antigo macro-coxinha.png)
    direcao.json        opcional: direção de arte do produto (grade, vapor, luzes, giro);
                        o que faltar usa o padrão abaixo (o look da coxinha)
Saída: public/assets/reels/<id>.mp4 (720x1280, 30 fps, H.264, sem áudio)

Os dois movimentos são fisicamente exatos, então o produto não deforma:
1) Plano de cima: com a câmera a 90°, girar a câmera é o mesmo que girar a
   imagem. O giro é lento e contínuo, com uma leve aproximação.
2) Macro: a câmera desliza de lado (trilho) até parar com o salgado no centro.
   O salgado anda mais que o fundo desfocado (parallax). O foco "entra" no
   salgado no começo e sobe vapor. Sem feixe de brilho passando pelo salgado:
   é o efeito que mais denuncia "vídeo de IA" (skill: Q4, glint só se necessário).

Escolhas de linguagem (skill video-shotcraft, aesthetic-rules e cartões de câmera):
- Troca de plano por "passagem de foco": o plano de cima perde o foco enquanto o
  macro entra em foco, em vez de um fade seco.
- O trilho tem ponto final (curva assimétrica, chega devagar) e o plano termina
  parado com um push-in quase imperceptível: o último quadro funciona como pôster (R1/R3).
- Nenhum brilho/feixe artificial (Q4) e sem tremor de câmera (Q3).
- Sem som: no site o vídeo toca mudo (ProductReels.tsx usa muted + autoPlay).

Acabamento (skill color-grading-finishing): o mesmo grade nos dois planos para o corte
casar; o dourado do empanado é a cor protegida; saída SDR Rec.709 com tags de cor.
Cada produto ajusta o look no direcao.json (temperatura, densidade, saturação) para
combinar com o ambiente da cena, sempre sem tirar o empanado do dourado real.
"""

from __future__ import annotations

import json
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_reels as rr  # noqa: E402  (helpers compartilhados: vapor, luzes, encoder)

W, H, FPS = rr.W, rr.H, rr.FPS
CINE_DIR = Path(__file__).resolve().parent / "cinematico"

DURATION = 9.0
SHOT1_END = 4.6            # fim do plano de cima
XFADE = 0.6                # passagem de foco entre os planos
HANDOFF_BLUR = 9.0         # quanto o plano de cima desfoca ao sair (px)
FADE_IN, FADE_OUT = 0.45, 0.6

# Plano 1 — giro de cima
SPIN_DEG = 26.0            # quanto a câmera gira no plano (graus, total)
SPIN_PUSH = 0.035          # aproximação bem leve durante o giro
BOARD_CENTER = (0.5, 0.45)  # centro da tábua na imagem do GPT (frações)
SCREEN_PIVOT_Y = 0.40      # onde o centro da tábua fica na tela

# Plano 2 — macro com trilho
SLIDE_FG = 38.0            # o salgado entra deslocado e o trilho o traz até o centro (px);
                           # mais que isso corta a metade direita na borda da tela
SLIDE_BG = 12.0            # o fundo desfocado anda menos (parallax ~0.3x)
RAIL_TIME = 3.1            # segundos até o trilho parar
RAIL_BEZIER = (0.45, 0.0, 0.18, 1.0)  # sai firme e chega bem devagar (cartão depth-layer-moves)
HOLD_PUSH = 0.022          # push-in quase imperceptível no fim; começa um pouco antes de o trilho
                           # parar (RAIL_TIME * 0.8), de propósito: sem quadro morto nem tranco
MACRO_FOCUS_Y = 0.36       # altura do centro do salgado na tela
MACRO_MAX_ZOOM = 1.5       # limite da aproximação do close por produto (mais que isso perde nitidez)
FOCUS_PULL = 0.9           # segundos até o salgado ficar em foco


# Acabamento (color grading + finishing): aplicado igual nos dois planos para o corte casar
GRADE_CONTRAST = 0.22      # curva em S (blend com smoothstep): pretos mais densos, brilhos com ombro suave
GRADE_SAT = 1.07           # leve; o dourado do empanado é a cor a proteger, não a exagerar
SHADOW_TINT = (-0.006, 0.004, 0.016)    # sombras levemente frias -> separa do dourado quente
HIGHLIGHT_TINT = (0.022, 0.010, -0.018)  # brilhos quentes
BLOOM_THRESH, BLOOM_GAIN = 0.62, 0.30    # difusão/halation nos brilhos
BLOOM_RGB = np.array([1.0, 0.80, 0.55], dtype=np.float32)
SHOULDER_KNEE = 0.86       # a partir daqui o canal mais forte entra no ombro suave
GRAIN = 2.2               # intensidade do grão (0-255); mais forte nos meios-tons, esconde banding
GRAIN_SCALE = 2            # grão gerado em 1/2 da resolução e ampliado: mais "filme" e comprime melhor
CRF = 22
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

_v = np.linspace(0.0, 1.0, 256, dtype=np.float32)

# Direção de arte padrão (o look da coxinha). Cada produto pode trocar qualquer chave
# em cinematico/<id>/direcao.json; as chaves têm o mesmo nome em minúsculas.
DEFAULT_DIRECTION = {
    "contrast": GRADE_CONTRAST,
    "sat": GRADE_SAT,
    "shadow_tint": SHADOW_TINT,
    "highlight_tint": HIGHLIGHT_TINT,
    "bloom_gain": BLOOM_GAIN,
    "bloom_rgb": BLOOM_RGB.tolist(),
    "grain": GRAIN,
    "steam": 1.8,          # força do vapor no macro (0 = sem vapor)
    "orbs": 1.0,           # força das luzes desfocadas na frente da lente (0 = sem)
    "spin": 1,             # sentido do giro de cima (1 ou -1)
    "board_center": list(BOARD_CENTER),
    "macro_zoom": 1.0,     # aproximação do close (1 a 1.5), para salgado que vem pequeno na imagem
}


class Look:
    """Grade de um produto, já em tabelas prontas para o grade()."""

    def __init__(self, d: dict):
        self.d = d
        c = float(d["contrast"])
        self.curve = _v + c * (_v * _v * (3 - 2 * _v) - _v)  # curva em S (por canal)
        self.sat = float(d["sat"])
        self.shadow = np.array(d["shadow_tint"], dtype=np.float32)
        self.highlight = np.array(d["highlight_tint"], dtype=np.float32)
        self.bloom = np.array(d["bloom_rgb"], dtype=np.float32) * float(d["bloom_gain"])
        self.grain = float(d["grain"])


def load_direction(pid: str) -> dict:
    d = dict(DEFAULT_DIRECTION)
    path = CINE_DIR / pid / "direcao.json"
    if path.exists():
        custom = json.loads(path.read_text(encoding="utf-8"))
        unknown = set(custom) - set(d) - {"nota"}
        if unknown:
            raise ValueError(f"{path}: chaves desconhecidas {sorted(unknown)}")
        d.update({k: v for k, v in custom.items() if k != "nota"})
        _check_direction(d, path)
    return d


def _check_direction(d: dict, path: Path) -> None:
    """Valores inválidos viram erro claro aqui, em vez de NaN no vídeo ou render travado."""
    def num(v) -> bool:
        return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)

    for k, v in d.items():
        vals = list(v) if isinstance(v, (list, tuple)) else [v]
        if not vals or not all(num(x) for x in vals):
            raise ValueError(f"{path}: '{k}' precisa ser número finito (ou lista deles), veio {v!r}")
    for k in ("shadow_tint", "highlight_tint", "bloom_rgb"):
        if len(d[k]) != 3:
            raise ValueError(f"{path}: '{k}' precisa ter 3 valores (R, G, B)")
    bc = d["board_center"]
    # pivô do giro fora da imagem: _min_scale() nunca acharia uma escala válida (laço infinito)
    if not isinstance(bc, (list, tuple)) or len(bc) != 2 or not all(0.05 <= c <= 0.95 for c in bc):
        raise ValueError(f"{path}: 'board_center' precisa ser [x, y] entre 0.05 e 0.95")


def smooth(t: float) -> float:
    return rr.ease(t)


def cubic_bezier(p1x: float, p1y: float, p2x: float, p2y: float):
    """Easing igual ao cubic-bezier() do CSS: devolve f(t) para t em 0..1."""
    def coord(s: float, a: float, b: float) -> float:
        return 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3

    def f(t: float) -> float:
        t = min(max(t, 0.0), 1.0)
        lo, hi = 0.0, 1.0
        for _ in range(40):  # bissecção em x (monótono para estes pontos de controle)
            mid = (lo + hi) / 2
            if coord(mid, p1x, p2x) < t:
                lo = mid
            else:
                hi = mid
        return coord((lo + hi) / 2, p1y, p2y)

    return f


rail_ease = cubic_bezier(*RAIL_BEZIER)


def soft_gamut(x: np.ndarray, knee: float = SHOULDER_KNEE) -> np.ndarray:
    """Ombro suave por pixel: quando o canal mais forte passa do joelho, puxa a cor para a
    luminância (mesmo tom, menos croma) em vez de deixar o canal estourar. Protege a textura
    do empanado, que é laranja saturado e estoura primeiro no vermelho."""
    m = x.max(-1)
    lum = x @ LUMA
    over = m > knee
    if not over.any():
        return x
    mo, lo = m[over], lum[over]
    span = 1 - knee
    target = knee + span * np.tanh((mo - knee) / span)
    lc = np.minimum(lo, target)  # quase branco (luminância acima do alvo): comprime a luminância também
    s = np.clip((target - lc) / np.maximum(mo - lo, 1e-4), 0, 1)
    xo = x[over]
    x[over] = lc[:, None] + (xo - lo[:, None]) * s[:, None]
    return x


def grade(frame: np.ndarray, grain_rng: np.random.Generator, look: Look) -> np.ndarray:
    """frame float32 0..255 (H,W,3) -> frame com a "cara" de cinema. Ordem: curva, cor, bloom, grão."""
    idx = np.clip(frame, 0, 255).astype(np.uint8)
    x = look.curve[idx]                                           # curva em S
    lum = (x @ LUMA)[..., None]
    x -= lum
    x *= look.sat                                                 # saturação
    x += lum
    x += look.shadow * (1 - lum) ** 2 + look.highlight * lum * lum  # split-tone
    np.clip(x, 0.0, None, out=x)
    soft_gamut(x)

    # bloom: brilhos desfocados combinados em "screen", com tom quente
    lum = x @ LUMA
    hi = np.clip((lum - BLOOM_THRESH) * (1 / (1 - BLOOM_THRESH)), 0, 1)
    small = Image.fromarray((hi * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    glow = np.asarray(small.filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR), dtype=np.float32)
    x = 1 - (1 - x) * (1 - (glow * (1 / 255))[..., None] * look.bloom)
    soft_gamut(x)

    # grão de luminância em meia resolução, ampliado (grãos maiores e mais macios)
    gh, gw = H // GRAIN_SCALE, W // GRAIN_SCALE
    noise = grain_rng.standard_normal((gh, gw), dtype=np.float32)
    noise = np.asarray(Image.fromarray(noise, mode="F").resize((W, H), Image.BILINEAR))[..., None]
    lum = x @ LUMA
    x *= 255.0
    x += noise * (look.grain * (0.35 + 2.6 * lum * (1 - lum)))[..., None]
    return x


# ---------------------------------------------------------------- plano 1


class OverheadSpin:
    def __init__(self, img: Image.Image, board_center=BOARD_CENTER, spin: int = 1):
        self.img = img
        self.iw, self.ih = img.size
        self.px, self.py = board_center[0] * self.iw, board_center[1] * self.ih
        self.spin = 1 if spin >= 0 else -1
        self.sx, self.sy = W / 2, H * SCREEN_PIVOT_Y
        self.k0 = self._min_scale()

    def _inside(self, k: float, theta: float) -> bool:
        c, s = math.cos(theta), math.sin(theta)
        for x, y in ((0, 0), (W, 0), (0, H), (W, H)):
            dx, dy = x - self.sx, y - self.sy
            u = self.px + (c * dx - s * dy) / k
            v = self.py + (s * dx + c * dy) / k
            if not (0 <= u <= self.iw and 0 <= v <= self.ih):
                return False
        return True

    def _min_scale(self) -> float:
        """Menor escala em que o quadro girado nunca sai da imagem (sem bordas vazias)."""
        half = math.radians(SPIN_DEG / 2)
        angles = [-half + i * (2 * half) / 24 for i in range(25)]
        k = max(W / self.iw, H / self.ih)
        while not all(self._inside(k, a) for a in angles):
            k *= 1.01
        return k * 1.01

    def render(self, t: float, defocus: float = 0.0) -> np.ndarray:
        """t: fração do plano (0..1); defocus: raio do desfoque de saída (px)."""
        p = smooth(t)
        theta = self.spin * math.radians(-SPIN_DEG / 2 + SPIN_DEG * (0.15 * t + 0.85 * p))
        k = self.k0 * (1 + SPIN_PUSH * p)
        c, s = math.cos(theta), math.sin(theta)
        coeffs = (
            c / k, -s / k, self.px - (c * self.sx - s * self.sy) / k,
            s / k, c / k, self.py - (s * self.sx + c * self.sy) / k,
        )
        frame = self.img.transform((W, H), Image.AFFINE, coeffs, Image.BICUBIC)
        if defocus > 0.3:
            frame = frame.filter(ImageFilter.GaussianBlur(defocus))
        else:
            frame = frame.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=2))
        return np.asarray(frame, dtype=np.float32)


# ---------------------------------------------------------------- plano 2


class MacroSlide:
    def __init__(self, fundo: Image.Image, coxinha: Image.Image, seed: int,
                 steam: float = 1.8, orbs: float = 1.0, zoom: float = 1.0):
        cw, ch = fundo.size
        if coxinha.size != fundo.size:
            raise ValueError("o recorte do salgado precisa ter o mesmo tamanho do macro-fundo.png")
        coxinha = coxinha.copy()
        coxinha.putalpha(coxinha.getchannel("A").point(lambda v: 0 if v < 24 else v))
        bbox = rr.solid_bbox(coxinha.getchannel("A"))
        if bbox is None:
            raise ValueError("recorte do salgado sem área opaca")
        self.k = max(W / cw, H / ch) * 1.06  # folga para o trilho não mostrar borda
        # aproximação do close (direcao.json): para salgados que a imagem traz pequenos, como o
        # pastel deitado; a largura do recorte não serve de medida porque inclui o papel/tábua
        self.k *= min(max(zoom, 1.0), MACRO_MAX_ZOOM)
        fx, fy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
        self.oy = min(max(H * MACRO_FOCUS_Y - fy * self.k, H - ch * self.k), 0)
        # centraliza o salgado na horizontal, sem deixar a imagem sair da tela
        self.ox = min(max(W / 2 - fx * self.k, W - cw * self.k), 0)
        self.max_dx = -self.ox  # o fundo anda para a direita: só a sobra da esquerda importa
        size = (round(cw * self.k), round(ch * self.k))
        self.bg = fundo.resize(size, Image.LANCZOS)
        self.fg = coxinha.resize(size, Image.LANCZOS).convert("RGBa")
        self.center = ((bbox[0] + bbox[2]) / 2 * self.k, fy * self.k)
        self.pivot = (self.center[0] + self.ox, self.center[1] + self.oy)  # centro do salgado na tela, parado
        self.width = (bbox[2] - bbox[0]) * self.k
        self.steam = None
        if steam > 0:
            self.steam = rr.Steam(seed, self.width * 0.6)
            for wisp in self.steam.wisps:  # o bokeh claro do fundo pede um vapor mais denso
                wisp["strength"] *= steam
        self.orbs = None
        if orbs > 0:
            self.orbs = rr.Orbs(seed)
            for orb in self.orbs.items:
                orb["strength"] *= orbs

    def _place(self, layer: Image.Image, dx: float, zoom: float = 1.0) -> Image.Image:
        """Camada deslocada dx e ampliada `zoom` em torno do centro do salgado na tela."""
        px, py = self.pivot
        coeffs = (1 / zoom, 0, px - px / zoom - (self.ox + dx), 0, 1 / zoom, py - py / zoom - self.oy)
        return layer.transform((W, H), Image.AFFINE, coeffs, Image.BILINEAR)

    def render(self, t: float, length: float) -> np.ndarray:
        p = smooth(t / length)
        rail = 1 - rail_ease(t / RAIL_TIME)           # 1 -> 0: o trilho termina com o salgado no centro
        hold = smooth((t - RAIL_TIME * 0.8) / max(length - RAIL_TIME * 0.8, 1e-6))
        zoom = 1 + HOLD_PUSH * hold
        bg_dx = max(-self.max_dx, min(self.max_dx, SLIDE_BG * rail))
        frame = np.asarray(self._place(self.bg, bg_dx, 1 + HOLD_PUSH * 0.5 * hold), dtype=np.float32)

        fg_dx = SLIDE_FG * rail
        fg = self._place(self.fg, fg_dx, zoom)
        blur = 5.0 * (1 - smooth(t / FOCUS_PULL))  # foco entrando no salgado
        if blur > 0.3:
            fg = fg.filter(ImageFilter.GaussianBlur(blur))
        fg_arr = np.asarray(fg, dtype=np.float32)
        alpha = fg_arr[..., 3:4] / 255
        frame = frame * (1 - alpha) + fg_arr[..., :3]

        cx = self.pivot[0] + fg_dx * zoom
        cy = self.pivot[1]
        if self.steam:
            self.steam.apply(frame, t + 2.0, (cx, cy), 1.0)
        if self.orbs:
            self.orbs.apply(frame, p)
        return frame


# ---------------------------------------------------------------- vídeo


def frame_maker(pid: str):
    """Monta as camadas do produto e devolve make_frame(i) -> bytes RGB do quadro i."""
    src = CINE_DIR / pid
    d = load_direction(pid)
    look = Look(d)
    cutout = src / "macro-salgado.png"
    if not cutout.exists():
        cutout = src / "macro-coxinha.png"  # nome usado na primeira versão (coxinha-frango)
    overhead = OverheadSpin(Image.open(src / "overhead.png").convert("RGB"),
                            tuple(d["board_center"]), int(d["spin"]))
    macro = MacroSlide(
        Image.open(src / "macro-fundo.png").convert("RGB"),
        Image.open(cutout).convert("RGBA"),
        seed=sum(map(ord, pid)),
        steam=float(d["steam"]),
        orbs=float(d["orbs"]),
        zoom=float(d["macro_zoom"]),
    )
    vig = rr.vignette()
    shot2_start = SHOT1_END - XFADE
    shot2_len = DURATION - shot2_start

    def make_frame(i: int) -> bytes:
        t = i / FPS
        frame = None
        if t < SHOT1_END:
            # passagem de foco: o plano de cima desfoca enquanto o macro entra em foco
            defocus = HANDOFF_BLUR * smooth((t - (shot2_start - 0.25)) / (XFADE + 0.25))
            frame = overhead.render(t / SHOT1_END, defocus)  # fração 0..1 do plano 1
        if t >= shot2_start:
            b = macro.render(t - shot2_start, shot2_len)
            if frame is None:
                frame = b
            else:
                m = smooth((t - shot2_start) / XFADE)
                frame = frame * (1 - m) + b * m
        frame = grade(frame * vig, np.random.default_rng(i), look)  # grão com semente do quadro: reproduzível
        fade = min(smooth(t / FADE_IN), smooth((DURATION - t) / FADE_OUT))
        return np.clip(frame * fade, 0, 255).astype(np.uint8).tobytes()

    return make_frame


_worker_frame = None


def _init_worker(pid: str) -> None:
    global _worker_frame
    _worker_frame = frame_maker(pid)


def _render_index(i: int) -> bytes:
    return _worker_frame(i)


def render(pid: str, out: Path | None = None, workers: int | None = None) -> Path:
    """Renderiza o vídeo. Os quadros são independentes, então saem em paralelo (na ordem)."""
    if out is None:
        rr.OUT_DIR.mkdir(parents=True, exist_ok=True)
        out = rr.OUT_DIR / f"{pid}.mp4"
    workers = workers or max(1, min(4, (os.cpu_count() or 2) - 1))
    proc = rr.encoder(out, crf=CRF)
    try:
        total, batch = int(DURATION * FPS), workers * 6  # lotes: limita os quadros prontos na memória
        with ProcessPoolExecutor(workers, initializer=_init_worker, initargs=(pid,)) as pool:
            for start in range(0, total, batch):
                for data in pool.map(_render_index, range(start, min(total, start + batch)), chunksize=2):
                    proc.stdin.write(data)
    finally:
        proc.stdin.close()
        code = proc.wait()
    if code != 0:
        raise RuntimeError(f"ffmpeg falhou em {pid}")
    print(f"ok  {pid:28s} (cinematográfico)  {out.stat().st_size / 1e6:.2f} MB", flush=True)
    return out


def has_cinematic(pid: str) -> bool:
    return (CINE_DIR / pid / "overhead.png").exists()


if __name__ == "__main__":
    for product_id in sys.argv[1:] or ["coxinha-frango"]:
        render(product_id)
