#ml training for plastic type classification using cnn model and save the model as CNN_Plastic.h5
import os  #chaeck a folder exists or not ,directory operations
import tensorflow as tf #deep larning framework,it provide cnn ,neaural network,cnn engine   TensorFlow
from tensorflow.keras.models import Sequential # tenserflow here kera  models and here a directory calle dmodels prebul;it models # type: ignore ,higer leve api inside tenserflow neaural network cration input->conv->pooling->covl->Dense->o/p
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout # cnn layers,each layers has their own fn
from tensorflow.keras.preprocessing.image import ImageDataGenerator # automatically load and preprocess images from directories

# Data parameters
IMG_WIDTH, IMG_HEIGHT = 224, 224 # Common size for CNNs, can be adjusted based on dataset and model requirements
BATCH_SIZE = 32 #max 32 images at a time process
EPOCHS = 4 # Entire dataset trained 4 times.

# The dataset downloaded from Kaggle into DATASET_PLASTIC 
# should contain a structure like: 
# DATASET_PLASTIC/Plastic types/1_PET/
# DATASET_PLASTIC/Plastic types/2_HDPE/
# DATASET_PLASTIC/Plastic types/3_PVC/ ...
BASE_DIR = 'DATASET_PLASTIC/Plastic types' #plastic images strorred

def create_model(num_classes): #cnn model no of palstic class,total categories 
    model = Sequential([ #cnn architecture 
        Conv2D(32, (3, 3), activation='relu', input_shape=(IMG_WIDTH, IMG_HEIGHT, 3)),
        MaxPooling2D(pool_size=(2, 2)), #learn about image size shape reduce siz for cnn model

        Conv2D(64, (3, 3), activation='relu'),
        MaxPooling2D(pool_size=(2, 2)),   #learn again more complex features

        Conv2D(128, (3, 3), activation='relu'),
        MaxPooling2D(pool_size=(2, 2)), #even depper

        Flatten(),
        Dense(128, activation='relu'), #conv 2d layer to 1d dense layer
        Dropout(0.5),
        # Multi-class classification
        Dense(num_classes, activation='softmax') #final prediction layer pET on 1, HDPE on 2, PVC on 3 etc
    ])

    model.compile(optimizer='adam', #learn faster
                  loss='categorical_crossentropy',
                  metrics=['accuracy'])
    
    return model

def train_model(): #train model
    print("Setting up data generator for Plastic Types...")
    
    # Using validation_split since Kaggle dataset doesn't have split TRAIN/TEST folders
    datagen = ImageDataGenerator( # Prepares images before training.
        rescale=1./255,
        shear_range=0.2,  #oru image engane koduthalum model learn cheyyan sadhikkum diff angle zoom or zoom out
        zoom_range=0.2,
        horizontal_flip=True,
        validation_split=0.2 # 20% for validation,80% training
    )

    print(f"Looking for dataset in {BASE_DIR}...")
    if not os.path.exists(BASE_DIR):
        print(f"Error: Directory {BASE_DIR} not found.")
        return  #else load images 

    train_generator = datagen.flow_from_directory(
        BASE_DIR,
        target_size=(IMG_WIDTH, IMG_HEIGHT), #load images from directory
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training'
    )

    validation_generator = datagen.flow_from_directory(
        BASE_DIR,
        target_size=(IMG_WIDTH, IMG_HEIGHT),
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation'
    )

    num_classes = len(train_generator.class_indices)
    print(f"Found {num_classes} plastic classes: {train_generator.class_indices}")
    
    # Save the class indices so the Flask app knows which index = which string
    import json
    with open('plastic_classes.json', 'w') as f:
        json.dump(train_generator.class_indices, f)

    print("Building Plastic Type CNN model...")
    model = create_model(num_classes) #call the cnn model fn
    model.summary() #display each layer details

    print("Starting training (this might take a few minutes)...")
    history = model.fit(
        train_generator,  #training using the prebulit model and the images from directory
        steps_per_epoch=train_generator.samples // BATCH_SIZE,
        epochs=EPOCHS,
        validation_data=validation_generator,
        validation_steps=validation_generator.samples // BATCH_SIZE
    )

    print("Training complete. Saving model as CNN_Plastic.h5...")
    model.save('CNN_Plastic.h5')
    print("Model saved to CNN_Plastic.h5!")

if __name__ == '__main__': #run the train model function
    train_model()
