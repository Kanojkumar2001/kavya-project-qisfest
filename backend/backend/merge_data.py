import os
import shutil
from pathlib import Path

def merge_folders():
    base_data = Path('data')
    
    # Merge 'tongue' into 'tongue_images'
    if (base_data / 'tongue').exists() and (base_data / 'tongue_images').exists():
        print("Merging 'tongue' into 'tongue_images'...")
        for class_dir in (base_data / 'tongue').iterdir():
            if class_dir.is_dir():
                target_dir = base_data / 'tongue_images' / class_dir.name
                target_dir.mkdir(exist_ok=True)
                for img in class_dir.glob('*'):
                    shutil.move(str(img), str(target_dir / img.name))
        shutil.rmtree(base_data / 'tongue')

    # Also check 'skin_images' vs 'skin' if needed
    if (base_data / 'skin').exists() and (base_data / 'skin_images').exists():
        print("Merging 'skin' into 'skin_images'...")
        for class_dir in (base_data / 'skin').iterdir():
            if class_dir.is_dir():
                target_dir = base_data / 'skin_images' / class_dir.name
                target_dir.mkdir(exist_ok=True)
                for img in class_dir.glob('*'):
                    shutil.move(str(img), str(target_dir / img.name))
        shutil.rmtree(base_data / 'skin')

if __name__ == "__main__": merge_folders()
