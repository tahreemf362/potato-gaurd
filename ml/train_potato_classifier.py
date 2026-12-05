"""
PotatoGuard AI — Transfer Learning Training Pipeline (Kaggle PlantVillage Potato Dataset)
Trains a MobileNetV2 image classifier on the 3 Kaggle Potato classes:
  - Potato___Early_blight
  - Potato___Late_blight
  - Potato___Healthy

Usage (in Google Colab or local Python 3.10+ environment with Kaggle CLI configured):
  1. Download dataset:
       kaggle datasets download -d arjuntejaswi/plant-village -p data/ --unzip
       # Or keep only the 3 Potato___* folders under data/potato_dataset/
  2. Install dependencies:
       pip install tensorflow scikit-learn matplotlib
  3. Run training:
       python ml/train_potato_classifier.py --data_dir data/potato_dataset --epochs 15
"""

import argparse
import json
from pathlib import Path
import tensorflow as tf


CLASS_NAMES = [
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___Healthy",
]


def build_datasets(data_dir: Path, img_size=(224, 224), batch_size=32, seed=42):
    train_ds = tf.keras.utils.image_dataset_from_directory(
        data_dir,
        validation_split=0.2,
        subset="training",
        seed=seed,
        image_size=img_size,
        batch_size=batch_size,
        class_names=CLASS_NAMES,
        label_mode="categorical",
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        data_dir,
        validation_split=0.2,
        subset="validation",
        seed=seed,
        image_size=img_size,
        batch_size=batch_size,
        class_names=CLASS_NAMES,
        label_mode="categorical",
    )

    autotune = tf.data.AUTOTUNE
    train_ds = train_ds.shuffle(1000).prefetch(buffer_size=autotune)
    val_ds = val_ds.prefetch(buffer_size=autotune)
    return train_ds, val_ds


def build_model(num_classes: int = 3, img_shape=(224, 224, 3)):
    data_augmentation = tf.keras.Sequential(
        [
            tf.keras.layers.RandomFlip("horizontal_and_vertical"),
            tf.keras.layers.RandomRotation(0.15),
            tf.keras.layers.RandomZoom(0.15),
            tf.keras.layers.RandomContrast(0.1),
        ],
        name="leaf_augmentation",
    )

    base_model = tf.keras.applications.MobileNetV2(
        input_shape=img_shape,
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    inputs = tf.keras.Input(shape=img_shape)
    x = data_augmentation(inputs)
    x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
    x = base_model(x, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.3)(x)
    x = tf.keras.layers.Dense(128, activation="relu")(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)

    model = tf.keras.Model(inputs, outputs, name="potatoguard_mobilenetv2")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model, base_model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", type=Path, required=True)
    parser.add_argument("--output_dir", type=Path, default=Path("ml/artifacts"))
    parser.add_argument("--epochs", type=int, default=12)
    parser.add_argument("--fine_tune_epochs", type=int, default=6)
    args = parser.parse_args()

    args.output_dir.mkdir(parents=True, exist_ok=True)
    train_ds, val_ds = build_datasets(args.data_dir)
    model, base_model = build_model(num_classes=len(CLASS_NAMES))

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss", patience=3, restore_best_weights=True
        ),
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(args.output_dir / "potatoguard_best.keras"),
            monitor="val_accuracy",
            save_best_only=True,
        ),
    ]

    print("Phase 1: Training classification head with frozen MobileNetV2 ImageNet weights...")
    model.fit(train_ds, validation_data=val_ds, epochs=args.epochs, callbacks=callbacks)

    print("Phase 2: Fine-tuning top 30 MobileNetV2 layers...")
    base_model.trainable = True
    for layer in base_model.layers[:-30]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=args.fine_tune_epochs,
        callbacks=callbacks,
    )

    val_loss, val_acc = model.evaluate(val_ds)
    print(f"Validation Accuracy: {val_acc:.4f} | Validation Loss: {val_loss:.4f}")

    # Export Keras & TFLite models + class label mapping
    model.save(args.output_dir / "potatoguard_final.keras")
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    tflite_model = converter.convert()
    (args.output_dir / "potatoguard.tflite").write_bytes(tflite_model)

    with open(args.output_dir / "class_names.json", "w", encoding="utf-8") as f:
        json.dump(CLASS_NAMES, f, indent=2)


if __name__ == "__main__":
    main()
