import requests
import os

def test_ieee_formatting():
    url = "http://localhost:8000/process"
    file_path = "sample_manuscript.docx"
    
    if not os.path.exists(file_path):
        print(f"Error: {file_path} not found.")
        return

    with open(file_path, "rb") as f:
        files = {"file": (file_path, f, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
        data = {"template": "IEEE"}
        
        print(f"Sending request to {url}...")
        response = requests.post(url, files=files, data=data)
    
    if response.status_code == 200:
        result = response.json()
        print("Success!")
        print(f"Download URL: {result['download_url']}")
        print(f"Metadata: {result['metadata']}")
    else:
        print(f"Failed with status code: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_ieee_formatting()
