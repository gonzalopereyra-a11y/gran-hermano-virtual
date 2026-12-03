import os
import urllib.request
import math
from PIL import Image

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CLIENT_PUBLIC = os.path.join(BASE_DIR, "client", "public", "assets")
TILES_DIR = os.path.join(CLIENT_PUBLIC, "tiles")
FURNI_DIR = os.path.join(CLIENT_PUBLIC, "furni")

os.makedirs(TILES_DIR, exist_ok=True)
os.makedirs(FURNI_DIR, exist_ok=True)

# 1. Función para obtener la máscara dimétrica 2:1 estándar de Habbo (64x32)
def get_iso_mask(w=64, h=32):
    mask = []
    for y in range(h):
        if y < 16:
            x1 = 30 - 2 * y
            x2 = 33 + 2 * y
        else:
            x1 = 2 * (y - 16)
            x2 = 63 - 2 * (y - 16)
        mask.append((y, max(0, x1), min(w - 1, x2)))
    return mask

def generate_tiles():
    mask = get_iso_mask(64, 32)

    # A. Madera / Parquet
    wood = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    px = wood.load()
    for y, x1, x2 in mask:
        for x in range(x1, x2 + 1):
            is_edge = (x == x1 or x == x2 or y == 0 or y == 31)
            if is_edge:
                px[x, y] = (109, 69, 27, 255)
            elif (x + y * 2) % 16 == 0:
                px[x, y] = (83, 50, 17, 255)
            elif (x * 3 + y * 7) % 11 == 0:
                px[x, y] = (198, 146, 85, 255)
            elif ((x + y * 2) // 16) % 2 == 0:
                px[x, y] = (168, 116, 56, 255)
            else:
                px[x, y] = (153, 104, 48, 255)
    wood.save(os.path.join(TILES_DIR, "tile_wood.png"))
    print("Creado tile_wood.png")

    # B. Ajedrezado Cocina (Checkerboard 2:1)
    kitchen = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    px = kitchen.load()
    for y, x1, x2 in mask:
        for x in range(x1, x2 + 1):
            is_edge = (x == x1 or x == x2 or y == 0 or y == 31)
            if is_edge:
                px[x, y] = (38, 50, 56, 255)
            else:
                # Determinar cuadrante en perspectiva isométrica
                # La línea media va de (0,15) a (63,15) y de (31,0) a (31,31)
                u = (x - 32) + 2 * (y - 16)
                v = -(x - 32) + 2 * (y - 16)
                quad = (1 if u >= 0 else 0) ^ (1 if v >= 0 else 0)
                if abs(u) < 2 or abs(v) < 2:
                    px[x, y] = (120, 144, 156, 255) # Línea de junta / lechada
                elif quad == 1:
                    # Baldosa negra / carbón
                    noise = (x * 7 + y * 13) % 5
                    if noise == 0:
                        px[x, y] = (45, 60, 68, 255)
                    else:
                        px[x, y] = (38, 50, 56, 255)
                else:
                    # Baldosa blanca / marfil
                    noise = (x * 7 + y * 13) % 5
                    if noise == 0:
                        px[x, y] = (255, 255, 255, 255)
                    else:
                        px[x, y] = (236, 239, 241, 255)
    kitchen.save(os.path.join(TILES_DIR, "tile_kitchen.png"))
    print("Creado tile_kitchen.png")

    # C. Césped / Patio
    grass = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    px = grass.load()
    for y, x1, x2 in mask:
        for x in range(x1, x2 + 1):
            is_edge = (x == x1 or x == x2 or y == 0 or y == 31)
            if is_edge:
                px[x, y] = (46, 125, 50, 255)
            else:
                noise = ((x * 13) ^ (y * 29)) % 7
                if noise == 0:
                    px[x, y] = (129, 199, 132, 255) # Brizna clara
                elif noise == 1:
                    px[x, y] = (56, 142, 60, 255) # Sombra
                elif noise == 2:
                    px[x, y] = (76, 175, 80, 255)
                else:
                    px[x, y] = (102, 187, 106, 255) # Verde base
    grass.save(os.path.join(TILES_DIR, "tile_grass.png"))
    print("Creado tile_grass.png")

    # D. Agua Piscina
    water = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    px = water.load()
    for y, x1, x2 in mask:
        for x in range(x1, x2 + 1):
            is_edge = (x == x1 or x == x2 or y == 0 or y == 31)
            if is_edge:
                px[x, y] = (2, 136, 209, 255)
            else:
                wave = math.sin((x - y) * 0.4) + math.cos((x + y * 0.5) * 0.3)
                if wave > 1.2:
                    px[x, y] = (225, 245, 254, 255) # Reflejo de luz
                elif wave > 0.5:
                    px[x, y] = (79, 195, 247, 255)
                elif wave < -0.7:
                    px[x, y] = (3, 169, 244, 255) # Sombra
                else:
                    px[x, y] = (41, 182, 246, 255) # Azul piscina
    water.save(os.path.join(TILES_DIR, "tile_water.png"))
    print("Creado tile_water.png")

    # E. Alfombra Confesionario (Rojo Carmesí con Bordura Dorada)
    carpet = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    px = carpet.load()
    for y, x1, x2 in mask:
        for x in range(x1, x2 + 1):
            is_outer = (x == x1 or x == x2 or y == 0 or y == 31)
            is_gold_border = (x == x1 + 1 or x == x2 - 1 or y == 1 or y == 30 or x == x1 + 2 or x == x2 - 2 or y == 2 or y == 29)
            if is_outer:
                px[x, y] = (183, 28, 28, 255)
            elif is_gold_border:
                px[x, y] = (255, 213, 79, 255) # Borde dorado
            else:
                noise = (x * 11 + y * 17) % 4
                if noise == 0:
                    px[x, y] = (198, 40, 40, 255)
                else:
                    px[x, y] = (183, 28, 28, 255)
    carpet.save(os.path.join(TILES_DIR, "tile_carpet.png"))
    print("Creado tile_carpet.png")

    # F. Paredes Isométricas (wall_left y wall_right: 32x128)
    wall_left = Image.new("RGBA", (32, 128), (0, 0, 0, 0))
    px_l = wall_left.load()
    for y in range(128):
        for x in range(32):
            # Línea de perspectiva diagonal en la base
            # La base de wall_left baja de izquierda a derecha: (0, 112) a (31, 127)
            base_y = 112 + int(x * 0.5)
            if y > base_y:
                continue
            if x == 0 or y == 0 or y == base_y:
                px_l[x, y] = (144, 164, 174, 255) # Borde estructural
            elif y >= base_y - 8:
                px_l[x, y] = (69, 90, 100, 255) # Zócalo inferior
            elif y >= base_y - 10:
                px_l[x, y] = (120, 144, 156, 255) # Moldura zócalo
            elif y <= 8:
                px_l[x, y] = (176, 190, 197, 255) # Cornisa superior
            else:
                # Muro con gradiente suave
                lum = 220 + int(y * 0.15) - int(x * 0.5)
                px_l[x, y] = (min(245, lum), min(245, lum), min(248, lum + 3), 255)
    wall_left.save(os.path.join(TILES_DIR, "wall_left.png"))
    print("Creado wall_left.png")

    wall_right = Image.new("RGBA", (32, 128), (0, 0, 0, 0))
    px_r = wall_right.load()
    for y in range(128):
        for x in range(32):
            # La base de wall_right sube o baja hacia el otro lado: (0, 127) a (31, 112)
            base_y = 127 - int(x * 0.5)
            if y > base_y:
                continue
            if x == 31 or y == 0 or y == base_y:
                px_r[x, y] = (120, 144, 156, 255) # Borde estructural
            elif y >= base_y - 8:
                px_r[x, y] = (55, 71, 79, 255) # Zócalo más sombreado
            elif y >= base_y - 10:
                px_r[x, y] = (96, 125, 139, 255)
            elif y <= 8:
                px_r[x, y] = (144, 164, 174, 255)
            else:
                # Sombra lateral para dar volumen 3D
                lum = 195 + int(y * 0.12) - int(x * 0.4)
                px_r[x, y] = (min(225, lum), min(225, lum), min(230, lum + 3), 255)
    wall_right.save(os.path.join(TILES_DIR, "wall_right.png"))
    print("Creado wall_right.png")

def download_furniture():
    headers = {"User-Agent": "Mozilla/5.0"}
    items = [
        ("club_sofa.png", "https://www.habboassets.com/imaging/furniture/club_sofa.png?direction=2"),
        ("throne.png", "https://www.habboassets.com/imaging/furniture/throne.png?direction=2"),
        ("fridge.png", "https://www.habboassets.com/imaging/furniture/fridge.png?direction=2"),
        ("ktchn_oven.png", "https://www.habboassets.com/imaging/furniture/ktchn_oven.png?direction=2"),
        ("plant_pineapple.png", "https://www.habboassets.com/imaging/furniture/plant_pineapple.png?direction=2"),
        ("tv_luxus.png", "https://www.habboassets.com/imaging/furniture/tv_luxus.png?direction=2"),
        ("duck.png", "https://www.habboassets.com/imaging/furniture/duck.png"),
    ]

    for fname, url in items:
        target_path = os.path.join(FURNI_DIR, fname)
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req) as resp, open(target_path, "wb") as f:
                f.write(resp.read())
            print(f"Descargado mueble: {fname}")
        except Exception as e:
            print(f"Error descargando {fname}: {e}")

if __name__ == "__main__":
    generate_tiles()
    download_furniture()
