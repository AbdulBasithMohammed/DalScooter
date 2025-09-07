import json
import random
import string

def lambda_handler(event, context):

    # Generate a random string of length 8
    random_string = ''.join(random.choices(string.ascii_letters, k=8))
    # Generate a random key between 1 and 5
    key = random.randint(1, 5)
    
    return {
        'caeser' : random_string,
        'shift' : key
    }