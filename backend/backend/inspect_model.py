import torch

model_path = 'models/skin_model_final.pth'
try:
    checkpoint = torch.load(model_path, map_location='cpu')
    print("Keys in checkpoint:", checkpoint.keys())
    if 'model_state_dict' in checkpoint:
        keys = list(checkpoint['model_state_dict'].keys())
        print(f"First few keys in state_dict: {keys[:10]}")
        # Check fc keys
        fc_keys = [k for k in keys if k.startswith('fc.')]
        print(f"FC keys: {fc_keys}")
except Exception as e:
    print(f"Error: {e}")
