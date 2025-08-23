#!/bin/bash
# Simple script to create basic PNG icons for the Chrome extension

echo "Creating basic PNG icons for Sage extension..."

# Create a simple 1x1 purple pixel PNG and resize it
# This creates valid PNG files that Chrome can use as placeholders

# Base64 of a 1x1 purple PNG pixel
PURPLE_PNG="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAGA60e6kgAAAABJRU5ErkJggg=="

# Create icons directory if it doesn't exist
mkdir -p icons

# Create basic purple square icons
for size in 16 32 48 128; do
    echo "Creating icon${size}.png..."
    # Use ImageMagick if available, otherwise use a simple approach
    if command -v convert &> /dev/null; then
        # Create a purple square icon with ImageMagick
        convert -size ${size}x${size} xc:"#667eea" icons/icon${size}.png
    else
        # Fallback: decode base64 and create a basic file
        echo "$PURPLE_PNG" | base64 -d > icons/icon${size}.png
    fi
done

echo "✅ Basic icons created! For better icons, use the Python generator or HTML generator."
echo "The extension should now load in Chrome with basic placeholder icons."
