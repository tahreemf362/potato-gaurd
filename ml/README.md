# PotatoGuard AI — Kaggle PlantVillage Training Guide

This folder contains the reproducible **Transfer Learning** training script (`train_potato_classifier.py`) using **MobileNetV2** pretrained on ImageNet and fine-tuned on the **Kaggle PlantVillage Potato Leaf Dataset** (`Potato___Early_blight`, `Potato___Late_blight`, `Potato___Healthy`).

## Quick Start (Google Colab or Local Python)

1. Download the Kaggle PlantVillage dataset (e.g., `arjuntejaswi/plant-village`) and place the three potato directories inside `data/potato_dataset/`:
   - `data/potato_dataset/Potato___Early_blight/`
   - `data/potato_dataset/Potato___Late_blight/`
   - `data/potato_dataset/Potato___Healthy/`
2. Install TensorFlow:
   ```bash
   pip install tensorflow scikit-learn matplotlib
   ```
3. Train and export `.keras` + `.tflite` artifacts:
   ```bash
   python ml/train_potato_classifier.py --data_dir data/potato_dataset --epochs 12 --fine_tune_epochs 6
   ```

> **Note on Live Web Preview:** The hosted Node.js web application runs real-time potato leaf image classification via the server-side Gemini Vision endpoint (`/api/diagnose`) using the same PlantVillage 3-class potato taxonomy, because Kaggle dataset downloads and TensorFlow GPU training run outside the Node.js web sandbox.
