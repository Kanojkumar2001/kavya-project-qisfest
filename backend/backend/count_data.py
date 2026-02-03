import os
from pathlib import Path

def count_images(base_dir):
    base_path = Path(base_dir)
    if not base_path.exists():
        print(f"Directory {base_dir} not found")
        return

    for category in base_path.iterdir():
        if category.is_dir():
            files = list(category.rglob('*.jpg')) + list(category.rglob('*.jpeg')) + list(category.rglob('*.png'))
            print(f"{category.name}: {len(files)} images")

if __name__ == "__main__":
    count_images("data")
