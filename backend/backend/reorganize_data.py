import os
import shutil
from pathlib import Path

def setup_data():
    base_data = Path('data')
    categories = ['eye_images', 'nail_images', 'tongue_images', 'skin_images', 'medicines']
    
    for cat in categories:
        cat_path = base_data / cat
        if not cat_path.exists():
            cat_path.mkdir(parents=True, exist_ok=True)
            continue
            
        print(f"Checking {cat}...")
        
        # Find all images in this category (flat)
        images = list(cat_path.glob('*.jpg')) + list(cat_path.glob('*.jpeg')) + list(cat_path.glob('*.png'))
        
        for img in images:
            # Create a folder name from the image filename
            class_name = img.stem.replace(' ', '_').title()
            class_dir = cat_path / class_name
            class_dir.mkdir(exist_ok=True)
            
            # Move image into its class folder
            target_path = class_dir / img.name
            if not target_path.exists():
                print(f"  Moving {img.name} -> {class_name}/")
                shutil.move(str(img), str(target_path))
            else:
                print(f"  {img.name} already in {class_name}/")

if __name__ == "__main__":
    setup_data()
 