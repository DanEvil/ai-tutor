#!/usr/bin/env python3
"""
Generate placeholder icons for AI Tutor PWA, iOS, Android, and Electron.
Run this script to generate all required icon sizes.
"""

import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

# Brand colors
ELECTRIC_BLUE = '#1F5BFF'
WARM_WHITE = '#FBF8F0'
AMBER = '#FFB020'
GRAPHITE = '#0B1220'

def create_base_icon(size: int) -> Image.Image:
    """Create a base icon with the AI Tutor brand."""
    img = Image.new('RGBA', (size, size), ELECTRIC_BLUE)
    draw = ImageDraw.Draw(img)

    # Draw rounded rectangle background
    radius = size // 8
    draw.rounded_rectangle([0, 0, size, size], radius=radius, fill=ELECTRIC_BLUE)

    # Draw "И" (Imp) character - simplified
    center = size // 2
    char_size = size // 3

    # Head circle
    head_radius = char_size // 3
    head_y = center - char_size // 2
    draw.ellipse([
        center - head_radius, head_y - head_radius,
        center + head_radius, head_y + head_radius
    ], fill=WARM_WHITE)

    # Body
    body_width = char_size // 2
    body_height = char_size
    body_x = center - body_width // 2
    body_y = head_y + head_radius
    draw.rounded_rectangle([
        body_x, body_y,
        body_x + body_width, body_y + body_height
    ], radius=body_width // 4, fill=WARM_WHITE)

    # Arms (raised greeting)
    arm_width = body_width // 3
    arm_length = char_size // 2
    # Left arm
    draw.line([
        body_x, body_y + body_height // 4,
        body_x - arm_length, body_y - arm_length // 2
    ], fill=WARM_WHITE, width=arm_width)
    # Right arm
    draw.line([
        body_x + body_width, body_y + body_height // 4,
        body_x + body_width + arm_length, body_y - arm_length // 2
    ], fill=WARM_WHITE, width=arm_width)

    # Book under left arm
    book_x = body_x - arm_length - char_size // 6
    book_y = body_y - arm_length // 2
    draw.rounded_rectangle([
        book_x, book_y,
        book_x + char_size // 3, book_y + char_size // 2
    ], radius=2, fill=AMBER)

    # Sparkles around character (happy state)
    sparkle_positions = [
        (center - char_size // 1.5, head_y - char_size // 4),
        (center + char_size // 1.5, head_y - char_size // 4),
        (center - char_size // 1.5, body_y + body_height + char_size // 4),
        (center + char_size // 1.5, body_y + body_height + char_size // 4),
    ]
    for sx, sy in sparkle_positions:
        draw.ellipse([sx-3, sy-3, sx+3, sy+3], fill=AMBER)

    return img


def create_tray_icon(size: int) -> Image.Image:
    """Create a simplified tray icon (monochrome for Windows/Linux)."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    center = size // 2
    radius = size // 3

    # Simple "И" shape
    draw.ellipse([
        center - radius, center - radius,
        center + radius, center + radius
    ], outline=WARM_WHITE, width=max(1, size // 16))

    # Dot in center (simplified Imp)
    draw.ellipse([
        center - radius // 3, center - radius // 3,
        center + radius // 3, center + radius // 3
    ], fill=WARM_WHITE)

    return img


def generate_icons():
    """Generate all required icons."""
    project_root = Path(__file__).parent.parent
    resources_dir = project_root / 'apps' / 'desktop' / 'resources'
    pwa_icons_dir = project_root / 'apps' / 'web' / 'public' / 'icons'
    mobile_ios_dir = project_root / 'apps' / 'mobile' / 'ios' / 'App' / 'App' / 'Assets.xcassets' / 'AppIcon.appiconset'
    mobile_android_dir = project_root / 'apps' / 'mobile' / 'android' / 'app' / 'src' / 'main' / 'res'

    # Create directories
    resources_dir.mkdir(parents=True, exist_ok=True)
    pwa_icons_dir.mkdir(parents=True, exist_ok=True)
    mobile_ios_dir.mkdir(parents=True, exist_ok=True)

    # Android mipmap directories
    for density in ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']:
        (mobile_android_dir / f'mipmap-{density}').mkdir(parents=True, exist_ok=True)

    print("Generating desktop icons...")
    # Desktop icons
    sizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024]
    for size in sizes:
        icon = create_base_icon(size)
        icon.save(resources_dir / f'icon-{size}.png')

    # Main icon files
    create_base_icon(512).save(resources_dir / 'icon.png')
    create_base_icon(256).save(resources_dir / 'icon.icns')  # Will need conversion
    create_tray_icon(16).save(resources_dir / 'icon-tray.png')
    create_tray_icon(32).save(resources_dir / 'icon-tray@2x.png')

    print("Generating PWA icons...")
    # PWA icons (required sizes)
    pwa_sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    for size in pwa_sizes:
        icon = create_base_icon(size)
        icon.save(pwa_icons_dir / f'icon-{size}.png')

    # Maskable icon for Android
    maskable = create_base_icon(512)
    # Add safe zone padding (40% of size)
    safe_size = int(512 * 0.6)
    padding = (512 - safe_size) // 2
    maskable_safe = Image.new('RGBA', (512, 512), ELECTRIC_BLUE)
    maskable_safe.paste(maskable.resize((safe_size, safe_size)), (padding, padding))
    maskable_safe.save(pwa_icons_dir / 'icon-maskable-512.png')

    print("Generating iOS icons...")
    # iOS icons (AppIcon.appiconset)
    ios_sizes = {
        '20': [20, 40, 60],
        '29': [29, 58, 87],
        '40': [40, 80, 120],
        '60': [60, 120, 180],
        '76': [76, 152],
        '83.5': [167],
        '1024': [1024],
    }
    for base, sizes in ios_sizes.items():
        for size in sizes:
            icon = create_base_icon(size)
            icon.save(mobile_ios_dir / f'icon-{base}@{size//int(float(base))}x.png')

    print("Generating Android icons...")
    # Android icons
    android_sizes = {
        'mdpi': 48,
        'hdpi': 72,
        'xhdpi': 96,
        'xxhdpi': 144,
        'xxxhdpi': 192,
    }
    for density, size in android_sizes.items():
        icon = create_base_icon(size)
        icon.save(mobile_android_dir / f'mipmap-{density}' / 'ic_launcher.png')
        icon.save(mobile_android_dir / f'mipmap-{density}' / 'ic_launcher_round.png')

    # Play store icon (512x512)
    create_base_icon(512).save(mobile_android_dir / 'play_store_icon.png')

    print("Generating notification icons...")
    # Notification icon (white silhouette)
    notif_icon = create_tray_icon(24)
    for density, size in android_sizes.items():
        notif = notif_icon.resize((size, size))
        notif.save(mobile_android_dir / f'mipmap-{density}' / 'ic_stat_icon_config_sample.png')

    print("Done! Icons generated.")


if __name__ == '__main__':
    generate_icons()