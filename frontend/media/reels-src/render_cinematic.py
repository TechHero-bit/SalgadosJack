"""Vídeo cinematográfico de um produto: plano de cima girando + macro com trilho lateral.

Uso (a partir da pasta frontend/):
    python media/reels-src/render_cinematic.py coxinha-frango

Entradas, geradas pelo GPT (veja BRIEF-coxinha-cinematico.md), em
media/reels-src/cinematico/<id>/:
    overhead.png        tábua vista exatamente de cima (90°)
    macro-fundo.png     fundo do close (bar desfocado), sem o salgado
    macro-coxinha.png   o salgado do close, recortado com fundo transparente
Saída: public/assets/reels/<id>.mp4 (720x1280, 30 fps, H.264, sem áudio)

Os dois movimentos são fisicamente exatos, então o produto não deforma:
1) Plano de cima: com a câmera a 90°, girar a câmera é o mesmo que girar a
   imagem. O giro é lento e contínuo, com uma leve aproximação.
2) Macro: a câmera desliza de lado (trilho) até parar com o salgado no centro.
   O salgado anda mais que o fundo desfocado (parallax). O foco "entra" no
   salgado no começo, um brilho de luz passa sobre ele e sobe vapor.

Escolhas de linguagem (skill video-shotcraft, aesthetic-rules e cartões de câmera):
- Troca de plano por "passagem de foco": o plano de cima perde o foco enquanto o
  macro entra em foco, em vez de um fade seco.
- O trilho tem ponto final (curva assimétrica, chega devagar) e o plano termina
  parado com um push-in quase imperceptível: o último quadro funciona como pôster (R1/R3).
- Um único brilho, só no salgado e recortado pelo contorno dele (Q4). Sem tremor de câmera (Q3).
- Sem som: no site o vídeo toca mudo (ProductReels.tsx usa muted + autoPlay).

Acabamento (skill color-grading-finishing): o mesmo grade nos dois planos para o corte
casar; o dourado do empanado é a cor protegida; saída SDR Rec.709 com tags de cor.
"""

from __future__ import annotations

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

# curva em S como tabela (aplicada por canal); o resto do grade depende da luminância
_v = np.linspace(0.0, 1.0, 256, dtype=np.float32)
CURVE = _v + GRADE_CONTRAST * (_v * _v * (3 - 2 * _v) - _v)
SHADOW_TINT_V = np.array(SHADOW_TINT, dtype=np.float32)
HIGHLIGHT_TINT_V = np.array(HIGHLIGHT_TINT, dtype=np.float32)
BLOOM_V = BLOOM_RGB * BLOOM_GAIN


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


def grade(frame: np.ndarray, grain_rng: np.random.Generator) -> np.ndarray:
    """frame float32 0..255 (H,W,3) -> frame com a "cara" de cinema. Ordem: curva, cor, bloom, grão."""
    idx = np.clip(frame, 0, 255).astype(np.uint8)
    x = CURVE[idx]                                                # curva em S
    lum = (x @ LUMA)[..., None]
    x -= lum
    x *= GRADE_SAT                                                # saturação
    x += lum
    x += SHADOW_TINT_V * (1 - lum) ** 2 + HIGHLIGHT_TINT_V * lum * lum  # split-tone
    np.clip(x, 0.0, None, out=x)
    soft_gamut(x)

    # bloom: brilhos desfocados combinados em "screen", com tom quente
    lum = x @ LUMA
    hi = np.clip((lum - BLOOM_THRESH) * (1 / (1 - BLOOM_THRESH)), 0, 1)
    small = Image.fromarray((hi * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    glow = np.asarray(small.filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR), dtype=np.float32)
    x = 1 - (1 - x) * (1 - (glow * (1 / 255))[..., None] * BLOOM_V)
    soft_gamut(x)

    # grão de luminância em meia resolução, ampliado (grãos maiores e mais macios)
    gh, gw = H // GRAIN_SCALE, W // GRAIN_SCALE
    noise = grain_rng.standard_normal((gh, gw), dtype=np.float32)
    noise = np.asarray(Image.fromarray(noise, mode="F").resize((W, H), Image.BILINEAR))[..., None]
    lum = x @ LUMA
    x *= 255.0
    x += noise * (GRAIN * (0.35 + 2.6 * lum * (1 - lum)))[..., None]
    return x


# ---------------------------------------------------------------- plano 1


class OverheadSpin:
    def __init__(self, img: Image.Image):
        self.img = img
        self.iw, self.ih = img.size
        self.px, self.py = BOARD_CENTER[0] * self.iw, BOARD_CENTER[1] * self.ih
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
        theta = math.radians(-SPIN_DEG / 2 + SPIN_DEG * (0.15 * t + 0.85 * p))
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
    def __init__(self, fundo: Image.Image, coxinha: Image.Image, seed: int):
        cw, ch = fundo.size
        if coxinha.size != fundo.size:
            raise ValueError("macro-coxinha.png precisa ter o mesmo tamanho do macro-fundo.png")
        coxinha = coxinha.copy()
        coxinha.putalpha(coxinha.getchannel("A").point(lambda v: 0 if v < 24 else v))
        bbox = rr.solid_bbox(coxinha.getchannel("A"))
        if bbox is None:
            raise ValueError("macro-coxinha.png sem área opaca")
        self.k = max(W / cw, H / ch) * 1.06  # folga para o trilho não mostrar borda
        fy = (bbox[1] + bbox[3]) / 2
        self.oy = min(max(H * MACRO_FOCUS_Y - fy * self.k, H - ch * self.k), 0)
        self.ox = (W - cw * self.k) / 2
        self.max_dx = -self.ox  # quanto o fundo pode andar sem mostrar borda
        size = (round(cw * self.k), round(ch * self.k))
        self.bg = fundo.resize(size, Image.LANCZOS)
        self.fg = coxinha.resize(size, Image.LANCZOS).convert("RGBa")
        self.center = ((bbox[0] + bbox[2]) / 2 * self.k, fy * self.k)
        self.pivot = (self.center[0] + self.ox, self.center[1] + self.oy)  # centro do salgado na tela, parado
        self.width = (bbox[2] - bbox[0]) * self.k
        self.steam = rr.Steam(seed, self.width * 0.6)
        for wisp in self.steam.wisps:  # o bokeh claro do fundo pede um vapor mais denso
            wisp["strength"] *= 1.8
        self.orbs = rr.Orbs(seed)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        self.xx, self.yy = xx, yy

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

        # brilho de luz que passa sobre o salgado (só onde ele existe)
        st = (t - FOCUS_PULL * 0.8) / 1.6
        if 0 <= st <= 1:
            pos = -0.3 + 1.6 * smooth(st)
            band = np.exp(-(((self.xx / W) + (self.yy / H) * 0.35 - pos) / 0.09) ** 2)
            glow = band[..., None] * alpha * (0.32 * math.sin(math.pi * st))
            frame += glow * (np.array([255, 222, 170], dtype=np.float32) - frame)

        cx = self.pivot[0] + fg_dx * zoom
        cy = self.pivot[1]
        self.steam.apply(frame, t + 2.0, (cx, cy), 1.0)
        self.orbs.apply(frame, p)
        return frame


# ---------------------------------------------------------------- vídeo


def frame_maker(pid: str):
    """Monta as camadas do produto e devolve make_frame(i) -> bytes RGB do quadro i."""
    src = CINE_DIR / pid
    overhead = OverheadSpin(Image.open(src / "overhead.png").convert("RGB"))
    macro = MacroSlide(
        Image.open(src / "macro-fundo.png").convert("RGB"),
        Image.open(src / "macro-coxinha.png").convert("RGBA"),
        seed=sum(map(ord, pid)),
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
        frame = grade(frame * vig, np.random.default_rng(i))  # grão com semente do quadro: reproduzível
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
