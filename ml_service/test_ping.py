#code send image to ml(flask server) and print the response from the server
import requests  #http request send http request to the server

url = 'http://127.0.0.1:5000/classify' #url of the flask server endpoint for classification api route
# Make sure the paths exist
files = {'image': open('DATASET/TEST/R/R_10012.jpg', 'rb')} # Using a recyclable image to test plastic class
try:
    response = requests.post(url, files=files)#send post req with image
    print("Response Status Code:", response.status_code) #sucess
    try:
        import json
        print("Response JSON:\n", json.dumps(response.json(), indent=2))   #convert in json format and print
    except:
        print("Response Text:", response.text)
except Exception as e:
    print("Error:", e)
