import sys
import os

# Add current directory to path
sys.path.append(os.getcwd())

try:
    print("Testing MedicineScannerModel...")
    from ml_models.medicine_scanner import MedicineScannerModel
    ms = MedicineScannerModel()
    print("✅ MedicineScannerModel initialized")
except Exception as e:
    print(f"❌ MedicineScannerModel failed: {e}")
    import traceback
    traceback.print_exc()

try:
    print("\nTesting VisualDiagnosisModel...")
    from ml_models.visual_diagnosis import VisualDiagnosisModel
    vd = VisualDiagnosisModel()
    print("✅ VisualDiagnosisModel initialized")
except Exception as e:
    print(f"❌ VisualDiagnosisModel failed: {e}")
    import traceback
    traceback.print_exc()
