#treat the ml model (flask server),recv image telgram bot ,run prediction using cnn model and return result at the json format
import os 
from flask import Flask, request, jsonify # Import Flask to create a web server and handle requests/responses
from flask_cors import CORS # Import CORS to allow our React or html frontend to talk to this Flask backend safely
import tensorflow as tf # Import TensorFlow, the main machine learning library we are using
from tensorflow.keras.models import load_model # type: ignore #Used to load saved models. ,#CNN.h5
#CNN_Plastic.h5
from tensorflow.keras.preprocessing import image # type: ignore # Tool to prepare images for the AI to understand
import numpy as np # Import NumPy for mathematical operations and arrays (which is how images are stored) #numeriacal python library for handling arrays and math operations
import cv2 # type: ignore # OpenCV, another image processing library
import json # Library to read and write JSON data

# Create our Flask web server application 
app = Flask(__name__)
# Enable CORS so our frontend can make requests to this server without getting blocked
CORS(app)

# --- Configuration & Setup ---
# Define the paths where our trained AI model files are saved
MODEL_PATH = 'CNN.h5' # The primary model (Organic vs. Recyclable)
PLASTIC_MODEL_PATH = 'CNN_Plastic.h5' # The secondary model (What type of plastic is it?)

# Create variables to hold our loaded models in memory
model = None
plastic_model = None

# We mimic the Kaggle notebook's labels: Organic = 0, Recyclable = 1
# This array translates the AI's number prediction back to a human-readable word ,0,1->human readeble format
class_names = ['Organic', 'Recyclable'] 

# We need the plastic class indices from the trained secondary model
plastic_class_names = {}
try:
    # Try to open the file that tells us which number corresponds to which plastic type (e.g., 0 = 'PET', 1 = 'HDPE')
    with open('plastic_classes.json', 'r') as f:
        # JSON saves dict as {"1_PET": 0}, we need an inverse dictionary mapping 0 -> "1_PET"
        plastic_indices = json.load(f)
        plastic_class_names = {int(v): k for k, v in plastic_indices.items()}
except Exception as e:
    # If the file isn't there, print a simple warning instead of crashing
    print("Warning: plastic_classes.json not found.", e)

# Function to load both our machine learning models into memory when the server starts
def load_ml_model():
    global model, plastic_model # Let Python know we want to modify the global variables defined above
    
    # Check if the primary model file exists and load it
    if os.path.exists(MODEL_PATH):
        try:
            model = load_model(MODEL_PATH)
            print("Primary model loaded successfully.")  #ORGANIC MODEL LOADED
        except Exception as e:
            print(f"Error loading primary model: {e}")
    
    # Check if the secondary plastic model file exists and load it
    if os.path.exists(PLASTIC_MODEL_PATH):
        try:
            plastic_model = load_model(PLASTIC_MODEL_PATH) #PLASTIC MODEL LOADED
            print("Plastic model loaded successfully.")
        except Exception as e:
            print(f"Error loading plastic model: {e}")

# Call the function to actually load the models right now
load_ml_model()  #This will run as soon as we start the server, so the models are ready to go when the first request comes in

# --- API Endpoints ---
# Create an endpoint to accept images. Use POST because we are sending data (an image file)
@app.route('/classify', methods=['POST']) #cleint send image to clasiify path
def classify_image():
    # Defensive check: if the main model didn't load, we can't classify anything. Return a 503 Service Unavailable error.
    if model is None:
        return jsonify({'error': 'Model not loaded or unavailable'}), 503

    # Check if the incoming request actually contains a file under the key 'image'
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    # Double check if the user accidentally submitted an empty form without selecting a file
    if file.filename == '':
        return jsonify({'error': 'No image provided'}), 400

    # We need to temporarily save the image to disk so TensorFlow can read it
    temp_path = 'temp_image.jpg'
    file.save(temp_path)

    try: 
        # --- Step 1: Prepare the Image ---
        # Load the image and resize it to 224x224 pixels. Our AI is trained strictly on this square size.
        img = image.load_img(temp_path, target_size=(224, 224))
        # Convert the picture of pixels into a grid of numbers (a NumPy array)
        img_array = image.img_to_array(img)  #conv image into mnumpy array
        # The AI expects a "batch" of images, even if we are only sending one. So we add an extra dimension (1, 224, 224, 3)
        img_array = np.expand_dims(img_array, axis=0)
        # Normalize the pixel values. Pixels go from 0-255. Divide by 255 to make them fall between 0 and 1.
        img_array /= 255.0

        # --- Step 2: Primary Classification (Organic vs Recyclable) ---
        # Ask the primary model to make a prediction
        predictions = model.predict(img_array)
        # Since it's binary, the output is a single decimal number between 0.0 and 1.0
        score = predictions[0][0] 

        print(f"Prediction Score: {score}")

        # The notebook defines a threshold of 0.5. 
        # Organic maps to 0 -> Score below 0.5,score >0.5 means recyclable
        # Recyclable maps to 1 -> Score above 0.5,score <0.5 means organic
        predicted_class_idx = 1 if score > 0.5 else 0
        predicted_class = class_names[predicted_class_idx]
        
        # Calculate how confident the AI is as a simple decimal
        confidence = score if predicted_class_idx == 1 else (1 - score)

        # We will use this variable later if we detect specific plastic
        plastic_type_str = None
        
        # --- Step 3: Secondary Classification (Is it a specific Plastic?) ---
        # If the primary model thinks it's Recyclable AND we have a plastic model loaded AND it's decently confident (> 60%)
        if predicted_class_idx == 1 and plastic_model is not None and confidence >= 0.60:
            print("Recyclable detected. Piping image to secondary Plastic Classification model...")
            
        # Pass the SAME prepared image into our second plastic model   #FIND THE TYPE OF PLASTIC WITH HIGHEST CONFIDENCE
            plastic_predictions = plastic_model.predict(img_array)
            # This is a multi-class model, so it returns an array of scores. We want the index of the highest vulnerable plastic type
            best_plastic_idx = np.argmax(plastic_predictions[0])
            # Grab the actual confidence percentage for that specific plastic type
            best_plastic_confidence = float(plastic_predictions[0][best_plastic_idx])
            
            # Look up what the index number means from our JSON file (e.g., 0 means 'PET')
            if best_plastic_idx in plastic_class_names:
                raw_class = plastic_class_names[best_plastic_idx]
                # Clean up the output string, e.g., '1_PET' -> 'PET'
                if '_' in raw_class:
                    plastic_type_str = raw_class.split('_')[1]
                else:
                    plastic_type_str = raw_class
                    
                print(f"Plastic Type Prediction: {plastic_type_str} at {best_plastic_confidence:.2f}")

        # --- Step 4: Finalize Output Logic ---
        # Priority 1: If it's very likely a specific plastic (confidence over 40%), output that explicit plastic type
        if plastic_type_str and best_plastic_confidence > 0.40:
             # If it just categorized it in the 'others' bucket, keep the output general
             if plastic_type_str.lower() == 'others':
                 ai_detected_type = "Plastic Waste"
             else:
                 ai_detected_type = f"Plastic Waste - {plastic_type_str}" #others
        # Priority 2: Not sure what it is? If confidence is too low (below 60%), tell the user we can't predict
        elif confidence < 0.60:
            ai_detected_type = "Can't Predict"
        # Priority 3: Output the primary model's guess ('Organic' or 'Recyclable')
        else:
            ai_detected_type = predicted_class  #oraganic,recycles

        # Create the final JSON dictionary to send back to our React application
        result = {
            'predicted_class': predicted_class,          # this stores the base prediction from the primary model. like organic,palstic
            'confidence': float(confidence * 100),       # Convert confidence to a percentage (e.g., 0.85 -> 85.0)
            'ai_detected_type': ai_detected_type,        # The smart formatted string we worked out above
            'plastic_type': plastic_type_str             # Just the raw plastic substring, if any
        }

        # Return it as an HTTP 200 OK JSON response final result to the prediction frontend
        return jsonify(result)

    # If anything breaks in the math or prediction, catch it here and return a 500 Server Error
    except Exception as e:
        print(f"Error classifying image: {e}")
        return jsonify({'error': str(e)}), 500
        
    # Finally block ALWAYS executes regardless of success or error. 
    # Use this to clean up the temporary image we saved to disk earlier so our computer doesn't fill up with pictures!
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)  #uselss image file delete cheyyum

# This line ensures the server only runs if we execute `python app.py` directly.
if __name__ == '__main__':
    # Start the Flask web server on port 5000. host='0.0.0.0' allows connections from the network.
    app.run(host='0.0.0.0', port=5000, debug=True)

