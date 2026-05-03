
// Variables for displaying the results on index.html
//let label = "";
//let confidence = "";

//Event listeners
const img = document.getElementById("image");
img.addEventListener("load", classifyImg);

//ml5.js image classification
function classifyImg() {
  ml5.imageClassifier('MobileNet')
  .then(modelLoaded())
  .then(classifier => classifier.classify(img))
  .then(results => {
    console.log(results);
    displayPrediction(results);
  });
}

// When the model is loaded
function modelLoaded() {
  console.log('Model Loaded!');
  document.getElementById('message').textContent = "model loaded...";
}

function displayPrediction(results) {
  /*
  document.getElementById('label').textContent = results[0].label;
  document.getElementById('confidence').textContent = (((results[0].confidence)*100).toFixed(2)) + " %";
  */
  let label = results[0].label;
  let confidence = (((results[0].confidence)*100).toFixed(2)) + " %";
  
  document.getElementById('label').textContent = label;
  document.getElementById('confidence').textContent = confidence;
}
