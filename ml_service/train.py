#ml training code for organic vs recyclable classification using cnn model and save the model as CNN.h5
import os
import tensorflow as tf
from tensorflow.keras.models import Sequential # type: ignore
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout # type: ignore
from tensorflow.keras.preprocessing.image import ImageDataGenerator # type: ignore

# Data parameters
IMG_WIDTH, IMG_HEIGHT = 224, 224
BATCH_SIZE = 32
EPOCHS = 3 # Keeping small for quick local demonstration (Kaggle notebook uses 10-15 usually, but 3 gets ~80% acc)

TRAIN_DIR = 'DATASET/TRAIN' #train directory 
TEST_DIR = 'DATASET/TEST' #test directory

def create_model():
    model = Sequential([
        Conv2D(32, (3, 3), activation='relu', input_shape=(IMG_WIDTH, IMG_HEIGHT, 3)), #help model learning
        MaxPooling2D(pool_size=(2, 2)),

        Conv2D(64, (3, 3), activation='relu'), 
        MaxPooling2D(pool_size=(2, 2)),

        Conv2D(128, (3, 3), activation='relu'),
        MaxPooling2D(pool_size=(2, 2)),

        Flatten(),
        Dense(128, activation='relu'),
        Dropout(0.5),
        Dense(1, activation='sigmoid') # Binary classification: O (Organic) vs R (Recyclable)
    ])

    model.compile(optimizer='adam', #faster learning 
                  loss='binary_crossentropy',
                  metrics=['accuracy'])
    
    return model

def train_model():
    print("Setting up data generators...")
    
    # Preprocessing identical to notebook
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True
    )

    test_datagen = ImageDataGenerator(rescale=1./255)

    print(f"Looking for dataset in {TRAIN_DIR}...")
    if not os.path.exists(TRAIN_DIR):
        print(f"Error: Directory {TRAIN_DIR} not found. Please ensure kaggle dataset is unzipped here.")
        return

    train_generator = train_datagen.flow_from_directory(
        TRAIN_DIR,
        target_size=(IMG_WIDTH, IMG_HEIGHT), #automatically load 
        batch_size=BATCH_SIZE,
        class_mode='binary'
    )

    validation_generator = test_datagen.flow_from_directory(
        TEST_DIR,
        target_size=(IMG_WIDTH, IMG_HEIGHT),
        batch_size=BATCH_SIZE,
        class_mode='binary'
    )

    print("Building Kaggle waste-classification CNN model...")
    model = create_model()
    model.summary()

    print("Starting training (this might take a few minutes)...")
    history = model.fit(
        train_generator,
        steps_per_epoch=train_generator.samples // BATCH_SIZE, 
        epochs=EPOCHS,
        validation_data=validation_generator,
        validation_steps=validation_generator.samples // BATCH_SIZE
    )

    print("Training complete. Saving model as CNN.h5...")
    model.save('CNN.h5')
    print("Model saved to CNN.h5!")

if __name__ == '__main__':
    train_model()
