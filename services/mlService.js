//node js backend ml service connection and logic to determine if user input matches ml prediction

//Sending a waste image to the ML model API Receiving the prediction resultChecking whether the AI result matches the user-selected waste type
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data'); //send files images through http request

const ML_API_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:5000/classify'; //This reads the URL from the environment variables (.env file).If it is not defined, it uses: 5000/classify as the default URL for the ML service. This allows flexibility in different environments (development, production, etc.) without changing the code.

async function classifyWasteImage(imagePath, userSelectedType) { //submit time imagepath and user selected waste type (Organic, Plastic, Mixed, Hazardous)
    try {
        const formData = new FormData();
        formData.append('image', fs.createReadStream(imagePath));  //image send to ml server
        
        const response = await axios.post(ML_API_URL, formData, {  
            headers: { ...formData.getHeaders() },//wait for ml serivice if it is not done fail ml server
            timeout: 10000 // 10 second timeout for ML response
        });
        
        const data = response.data;
        // data contains: { predicted_class, confidence, ai_detected_type, plastic_type }
        
        let match = false;
        let isAuthentic = false;

        if (data.ai_detected_type !== "Can't Predict") {
            // Check if the ML match user (Organic == Organic, etc.) 
            // The model only returns Organic or Recyclable.  
            // Let's assume 'Recyclable' matches 'Plastic' and 'Mixed' for simplicity if the user inputs those.
            if (data.ai_detected_type === 'Organic' && userSelectedType === 'Organic') {
                match = true;
                isAuthentic = true;
            } else if (data.ai_detected_type === 'Recyclable' && (userSelectedType === 'Plastic' || userSelectedType === 'Mixed' || userSelectedType === 'Hazardous')) {
                match = true;
                isAuthentic = true;
            } else {
                match = false;
                isAuthentic = false;
            }
        } else {
            // Can't Predict case (Low Confidence)
            match = null;
            isAuthentic = null;   //user does not match ai prediction
        }
        
        return {
            mlDetectedType: data.ai_detected_type,
            isAuthentic: isAuthentic,
            confidence: data.confidence,   // send final result to the node
            match: match,
            plasticType: data.plastic_type
        };
    } catch (e) {
        console.error('Error calling ML service:', e.message);   //if ml service fails,print error in the console
        throw e;
    }
}

module.exports = { classifyWasteImage };   //for other files to continue this function
