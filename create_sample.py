from docx import Document

def create_sample():
    doc = Document()
    doc.add_paragraph("Machine Learning in Climate Prediction: A Comprehensive Study")
    doc.add_paragraph("Alice Johnson, Bob Smith")
    doc.add_paragraph("Abstract")
    doc.add_paragraph("This study explores the application of various machine learning models to improve the accuracy of climate forecasting. We analyze historical data from 1950 to 2020 and identify key trends.")
    doc.add_paragraph("Introduction")
    doc.add_paragraph("Climate change represents one of the most significant challenges of our time. Traditional models often struggle with the complexity of environmental variables.")
    doc.add_paragraph("Methods")
    doc.add_paragraph("We utilized a Long Short-Term Memory (LSTM) network to process time-series data. The model was trained on AWS infrastructure.")
    doc.add_paragraph("References")
    doc.add_paragraph("[1] Smith, J. (2021). Foundations of ML. Nature.")
    doc.add_paragraph("[2] Doe, A. (2020). Climate Dynamics. Science.")
    
    doc.save("sample_manuscript.docx")
    print("Sample manuscript created: sample_manuscript.docx")

if __name__ == "__main__":
    create_sample()
