import re
from transformers import pipeline
from better_profanity import profanity

# Load AI toxicity detection model
toxicity_model = pipeline("text-classification", model="facebook/roberta-hate-speech-dynabench-r4-target")

# Load profanity filter
profanity.load_censor_words()

# Common bad words list (can be extended)
BAD_WORDS = {"abuse", "hate", "kill", "stupid", "idiot", "dumb"}

# Function to check profanity
def contains_profanity(text):
    return profanity.contains_profanity(text)  # Returns True if inappropriate

# Function to check toxicity
def is_toxic(text):
    result = toxicity_model(text)[0]
    return result["label"] == "hate_speech" and result["score"] > 0.7  # Confidence threshold

# Final AI-based review moderation function
def is_review_appropriate(review_text):
    review_text = review_text.lower()
    
    # Check for profanity
    if contains_profanity(review_text):
        return False
    
    # Check for toxic language
    if is_toxic(review_text):
        return False
    
    # Check against bad words list
    if any(word in review_text for word in BAD_WORDS):
        return False
    
    return True  # Review is clean
