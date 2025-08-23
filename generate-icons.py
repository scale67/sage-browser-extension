#!/usr/bin/env python3
"""
Sage Extension Icon Generator
Creates PNG icons for the Chrome extension using PIL/Pillow
"""

try:
    from PIL import Image, ImageDraw
    import os
except ImportError:
    print("Error: PIL/Pillow is required. Install it with: pip install Pillow")
    exit(1)

def create_icon(size):
    """Create a chat bubble icon of the specified size"""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Colors
    bg_color = (102, 126, 234)  # #667eea
    white = (255, 255, 255, 255)
    
    # Draw circular background
    margin = max(1, size // 16)
    draw.ellipse([margin, margin, size-margin, size-margin], fill=bg_color)
    
    # Draw chat bubble
    bubble_size = size * 0.6
    x = size * 0.2
    y = size * 0.15
    
    # Main bubble rectangle
    bubble_rect = [x, y, x + bubble_size, y + bubble_size * 0.7]
    draw.rectangle(bubble_rect, fill=white)
    
    # Bubble tail (triangle)
    tail_points = [
        (x, y + bubble_size * 0.7),
        (x + bubble_size * 0.2, y + bubble_size * 0.7),
        (x, y + bubble_size * 0.9)
    ]
    draw.polygon(tail_points, fill=white)
    
    # Draw dots inside bubble
    dot_size = max(1, size // 20)
    dot_y = y + bubble_size * 0.35
    
    for i in range(3):
        dot_x = x + bubble_size * 0.25 + i * bubble_size * 0.2
        dot_rect = [
            dot_x - dot_size, dot_y - dot_size,
            dot_x + dot_size, dot_y + dot_size
        ]
        draw.ellipse(dot_rect, fill=bg_color)
    
    return img

def main():
    """Generate all required icon sizes"""
    sizes = [16, 32, 48, 128]
    icons_dir = 'icons'
    
    # Create icons directory if it doesn't exist
    os.makedirs(icons_dir, exist_ok=True)
    
    print("Generating Sage extension icons...")
    
    for size in sizes:
        print(f"Creating icon{size}.png...")
        icon = create_icon(size)
        icon.save(f'{icons_dir}/icon{size}.png', 'PNG')
    
    print("✅ All icons generated successfully!")
    print("You can now load the extension in Chrome.")

if __name__ == '__main__':
    main()
