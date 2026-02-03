"""
Professional Unified Training Script for Aura Vitality
Implements better augmentation, validation, and performance monitoring.
"""

import os
import time
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader, WeightedRandomSampler
import torchvision.transforms as transforms
from torchvision.models import resnet18, ResNet18_Weights
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from PIL import Image
from pathlib import Path
import copy
import numpy as np

# Constants
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
IMG_SIZE = 224
BATCH_SIZE = 16
NUM_EPOCHS = 40
LEARNING_RATE = 0.0005

class ProfessionalDataset(Dataset):
    def __init__(self, image_paths, labels, transform=None):
        self.image_paths = image_paths
        self.labels = labels
        self.transform = transform
    
    def __len__(self):
        return len(self.image_paths)
    
    def __getitem__(self, idx):
        try:
            image = Image.open(self.image_paths[idx]).convert('RGB')
        except Exception:
            # Fallback for corrupted images
            image = Image.new('RGB', (IMG_SIZE, IMG_SIZE), color='white')
            
        if self.transform:
            image = self.transform(image)
        return image, self.labels[idx]

def get_transforms():
    train_transform = transforms.Compose([
        transforms.Resize((IMG_SIZE + 32, IMG_SIZE + 32)),
        transforms.RandomResizedCrop(IMG_SIZE, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    val_transform = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    return train_transform, val_transform

def load_data_from_dir(data_dir):
    data_dir = Path(data_dir)
    image_paths = []
    labels = []
    
    if not data_dir.exists():
        return [], []
        
    for subdir in data_dir.iterdir():
        if subdir.is_dir():
            label = subdir.name
            # Skip hidden folders or generic ones
            if label.startswith('.') or label.lower() == 'temp_scans':
                continue
                
            valid_exts = {'.jpg', '.jpeg', '.png', '.webp'}
            files = [f for f in subdir.rglob('*') if f.suffix.lower() in valid_exts]
            
            for img_path in files:
                image_paths.append(str(img_path))
                labels.append(label)
                
    return image_paths, labels

def train_model(category_name, data_dir, model_name):
    print(f"\n{'='*60}")
    print(f" TRAINING CATEGORY: {category_name}")
    print(f" DATA DIRECTORY: {data_dir}")
    print(f"{'='*60}")
    
    image_paths, labels_strings = load_data_from_dir(data_dir)
    
    if len(image_paths) < 2:
        print(f"⚠️ Warning: Not enough data for {category_name} (found {len(image_paths)} images). Skipping.")
        return
        
    # Encode labels
    label_encoder = LabelEncoder()
    labels = label_encoder.fit_transform(labels_strings)
    num_classes = len(label_encoder.classes_)
    
    # Save label mapping (Crucial for application compatibility)
    label_mapping = {str(i): label for i, label in enumerate(label_encoder.classes_)}
    os.makedirs('models', exist_ok=True)
    with open(f'models/{model_name}_labels.json', 'w') as f:
        json.dump(label_mapping, f, indent=2)
    
    print(f" Classes ({num_classes}): {label_encoder.classes_}")
    
    # Split data
    # For very small datasets, we need to be careful with stratify
    unique_labels = np.unique(labels)
    can_stratify = True
    for ul in unique_labels:
        if np.sum(labels == ul) < 2:
            can_stratify = False
            break
            
    test_size = 0.2 if len(image_paths) >= 10 else 0.1
    X_train, X_val, y_train, y_val = train_test_split(
        image_paths, labels, 
        test_size=test_size, 
        random_state=42, 
        stratify=labels if can_stratify else None
    )
    
    print(f" Train set: {len(X_train)} images, Val set: {len(X_val)} images")
        
    train_transform, val_transform = get_transforms()
    
    train_dataset = ProfessionalDataset(X_train, y_train, transform=train_transform)
    val_dataset = ProfessionalDataset(X_val, y_val, transform=val_transform)
    
    train_loader = DataLoader(train_dataset, batch_size=min(BATCH_SIZE, len(X_train)), shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=min(BATCH_SIZE, len(X_val)), shuffle=False)
    
    # Model configuration - ResNet18 is used to keep it lightweight for CPU
    model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    num_ftrs = model.fc.in_features
    
    # Re-implementing the specific architecture the backend expects
    model.fc = nn.Sequential(
        nn.Dropout(0.3),
        nn.Linear(num_ftrs, 256),
        nn.ReLU(),
        nn.Linear(256, num_classes)
    )
    
    model = model.to(DEVICE)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', factor=0.5, patience=3)
    
    best_model_wts = copy.deepcopy(model.state_dict())
    best_acc = 0.0
    
    for epoch in range(NUM_EPOCHS):
        # Training phase
        model.train()
        running_loss = 0.0
        running_corrects = 0
        
        for inputs, labels in train_loader:
            inputs = inputs.to(DEVICE)
            labels = labels.to(DEVICE).long()
            
            optimizer.zero_grad()
            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)
            loss = criterion(outputs, labels)
            
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item() * inputs.size(0)
            running_corrects += torch.sum(preds == labels.data)
            
        epoch_loss = running_loss / len(X_train)
        epoch_acc = running_corrects.double() / len(X_train)
        
        # Validation phase
        model.eval()
        val_loss = 0.0
        val_corrects = 0
        
        with torch.no_grad():
            for inputs, labels in val_loader:
                inputs = inputs.to(DEVICE)
                labels = labels.to(DEVICE).long()
                
                outputs = model(inputs)
                _, preds = torch.max(outputs, 1)
                loss = criterion(outputs, labels)
                
                val_loss += loss.item() * inputs.size(0)
                val_corrects += torch.sum(preds == labels.data)
                
        val_epoch_loss = val_loss / len(X_val)
        val_epoch_acc = val_corrects.double() / len(X_val)
        
        # Log every 5 epochs or last one
        if (epoch + 1) % 5 == 0 or epoch == NUM_EPOCHS - 1:
            print(f'Epoch {epoch+1}/{NUM_EPOCHS} - Val Loss: {val_epoch_loss:.4f} Acc: {val_epoch_acc:.4f}')
        
        # Deep copy the best model
        if val_epoch_acc >= best_acc:
            best_acc = val_epoch_acc
            best_model_wts = copy.deepcopy(model.state_dict())
            
        scheduler.step(val_epoch_loss)
        
    print(f'✓ Best Val Acc: {best_acc:4f}')
    
    # Save the best model weights
    model.load_state_dict(best_model_wts)
    checkpoint = {
        'model_state_dict': model.state_dict(),
        'num_classes': num_classes,
        'label_mapping': label_mapping,
    }
    torch.save(checkpoint, f'models/{model_name}_final.pth')
    print(f"✓ Saved models/{model_name}_final.pth")

def main():
    base_data = Path('data')
    mappings = {
        'Skin': ['skin_images', 'skin'],
        'Medicine': ['medicines', 'medicine'],
        'Eye': ['eye_images', 'eyes', 'eye'],
        'Nail': ['nail_images', 'nails', 'nail'],
        'Tongue': ['tongue_images', 'tongue', 'tounge', 'tongues']
    }
    
    os.makedirs('models', exist_ok=True)
    
    for cat_name, folder_options in mappings.items():
        found_dir = None
        for folder in folder_options:
            path = base_data / folder
            if path.exists() and path.is_dir():
                found_dir = str(path)
                break
        
        if found_dir:
            model_name = f"{cat_name.lower()}_model"
            try:
                train_model(cat_name, found_dir, model_name)
            except Exception as e:
                print(f"❌ Failed to train {cat_name}: {e}")
                import traceback
                traceback.print_exc()

if __name__ == "__main__":
    main()
