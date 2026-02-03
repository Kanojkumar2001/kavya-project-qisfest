import os
import csv
import shutil
from pathlib import Path

def reorganize_roboflow_dir(roboflow_dir, parent_target_dir):
    roboflow_dir = Path(roboflow_dir)
    parent_target_dir = Path(parent_target_dir)
    
    # Roboflow usually has train, valid, test folders
    for split in ['train', 'valid', 'test']:
        split_dir = roboflow_dir / split
        csv_path = split_dir / '_classes.csv'
        
        if not csv_path.exists():
            continue
            
        print(f"Processing {roboflow_dir.name}/{split}...")
        
        with open(csv_path, mode='r') as f:
            reader = csv.reader(f)
            headers = next(reader)
            # headers[0] is 'filename'
            # headers[1:] are class names
            
            for row in reader:
                if not row: continue
                filename = row[0].strip()
                src_path = split_dir / filename
                
                if not src_path.exists():
                    # print(f"  File not found: {filename}")
                    continue
                
                # Find which class has '1' (or ' 1')
                label = "Unknown"
                for i in range(1, len(row)):
                    if row[i].strip() == '1':
                        label = headers[i].strip()
                        break
                
                if label == "Unknown":
                    continue
                
                # Create target directory: parent_target_dir / label
                target_dir = parent_target_dir / label
                target_dir.mkdir(parents=True, exist_ok=True)
                
                # Move file (using a unique name if needed, but Roboflow names are unique)
                dest_path = target_dir / filename
                if not dest_path.exists():
                    shutil.move(str(src_path), str(dest_path))

def main():
    # Eye Images
    eye_roboflow = 'data/eye_images/eye classification.v1i.multiclass'
    if os.path.exists(eye_roboflow):
        reorganize_roboflow_dir(eye_roboflow, 'data/eye_images')
        
    # Medicines
    med_roboflow = 'data/medicines/PaliGemma-Medicines.v1i.multiclass'
    if os.path.exists(med_roboflow):
        reorganize_roboflow_dir(med_roboflow, 'data/medicines')
        
    print("Reorganization complete!")

if __name__ == "__main__":
    main()
