import requests
import os

def test_plagiarism():
    url = "http://localhost:8000/plagiarism"
    file_path = "sample_manuscript.docx"
    
    if not os.path.exists(file_path):
        print(f"File {file_path} not found.")
        return

    with open(file_path, "rb") as f:
        files = {"file": (os.path.basename(file_path), f, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
        response = requests.post(url, files=files)
        
    if response.status_code == 200:
        print("Plagiarism check successful!")
        print(response.json())
    else:
        print(f"Plagiarism check failed with status code: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_plagiarism()
