import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables from a .env file
load_dotenv()

# Configure the Generative AI API key from the environment variable
try:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set.")
    genai.configure(api_key=api_key)
except ValueError as e:
    print(f"Error: {e}")
    print("Please set your Google Gemini API key as an environment variable.")
    exit()

# Initialize the Flask app
app = Flask(__name__)
CORS(app) # This will allow cross-origin requests from your frontend

# Define the model to be used
model = genai.GenerativeModel('gemini-1.5-flash')

# Define the route for getting an AI response
@app.route('/get-ai-response', methods=['POST'])
def get_ai_response():
    try:
        data = request.get_json()
        user_prompt = data.get('prompt')

        if not user_prompt:
            return jsonify({'error': 'No prompt provided'}), 400

        # Generate content using the Gemini model
        response = model.generate_content(user_prompt)

        # Return the AI's response to the frontend
        return jsonify({'ai_response': response.text})

    except Exception as e:
        # Handle potential errors from the API call
        print(f"An error occurred: {e}")
        return jsonify({'error': 'An internal error occurred while processing the request'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)