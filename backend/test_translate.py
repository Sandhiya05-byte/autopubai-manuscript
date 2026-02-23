import requests
import json

def test_translation():
    url = "http://localhost:8000/translate"
    payload = {
        "metadata": {
            "title": "NEURAL NETWORKS IN MANUSCRIPT FORMATTING",
            "abstract": "This paper presents a novel approach to manuscript formatting using deep learning techniques.",
            "sections": [
                {"heading": "INTRODUCTION", "start_text_match": "Manuscript formatting is a critical"}
            ]
        },
        "content": [
            {"text": "Manuscript formatting is a critical part of academic publishing.", "style": "Normal"},
            {"text": "Professional standards such as IEEE require meticulous attention to detail.", "style": "Normal"},
            {"text": "Our approach utilizes Large Language Models to automate this process.", "style": "Normal"}
        ],
        "target_language": "Tamil",
        "template": "IEEE",
        "filename": "full_test_manuscript.docx"
    }
    
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            print("Translation successful!")
            print(json.dumps(response.json(), indent=2, ensure_ascii=False))
        else:
            print(f"Translation failed with status code: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"Error during test: {e}")

if __name__ == "__main__":
    test_translation()
