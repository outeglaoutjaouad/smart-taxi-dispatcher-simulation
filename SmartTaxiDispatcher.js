let Taxis = [
  { id: 1, position: 5, available: true, timeRemaining: 0, totalRides: 0 },
  { id: 2, position: 12, available: true, timeRemaining: 0, totalRides: 0 },
  { id: 3, position: 20, available: true, timeRemaining: 0, totalRides: 0 }
];

let Requests = [
  { reqId: 1, position: 10, duration: 3, time: 0 },
  { reqId: 2, position: 3, duration: 4, time: 2 },
  { reqId: 3, position: 18, duration: 2, time: 4 },
  { reqId: 4, position: 7, duration: 5, time: 5 }
];

let waitingQueue = [];
let currentTime = 0;
let simulationActive = false;
let timer = null;

function calculerDistance() {
  let tbody = document.getElementById("DistanceTable");
  if (!tbody) return;
  tbody.innerHTML = "";
  for (let i = 0; i < Taxis.length; i++) {
    for (let j = 0; j < Requests.length; j++) {
      let d = Math.abs(Taxis[i].position - Requests[j].position);
      let row = "<tr>" +
        "<td>" + Requests[j].reqId + "</td>" +
        "<td>" + Taxis[i].id + "</td>" +
        "<td>" + d + "</td>" +
        "</tr>";
      tbody.innerHTML += row;
    }
  }
}

function afficherRequests() {
  let tbody = document.getElementById("RequestsTable");
  if (!tbody) return;
  tbody.innerHTML = "";
  for (let i = 0; i < Requests.length; i++) {
    let r = Requests[i];
    let row = "<tr>" +
      "<td>" + r.reqId + "</td>" +
      "<td>" + r.position + "</td>" +
      "<td>" + r.duration + "</td>" +
      "<td>" + r.time + "</td>" +
      "</tr>";
    tbody.innerHTML += row;
  }
}


function afficherTaxis() {
  let tbody = document.getElementById("taxisTable");
  if (!tbody) return;
  tbody.innerHTML = "";
  for (let i = 0; i < Taxis.length; i++) {
    let taxi = Taxis[i];
    let statutTexte = taxi.available ? "Libre" : "Occupé";
    let statutClass = taxi.available ? "status-libre" : "status-occupe";
    let row = "<tr>" +
      "<td>" + taxi.id + "</td>" +
      "<td>" + taxi.position + "</td>" +
      "<td class='" + statutClass + "'>" + statutTexte + "</td>" +
      "<td>" + taxi.timeRemaining + "</td>" +
      "<td>" + taxi.totalRides + "</td>" +
      "</tr>";
    tbody.innerHTML += row;
  }
}

function afficherFileAttente() {
  let ul = document.getElementById("waitingList");
  if (!ul) return;
  ul.innerHTML = "";
  if (waitingQueue.length === 0) {
    ul.innerHTML = "<li>Aucune demande en attente</li>";
  } else {
    for (let i = 0; i < waitingQueue.length; i++) {
      let req = waitingQueue[i];
      ul.innerHTML += "<li>Request " + req.reqId + " (position: " + req.position + ", duration: " + req.duration + ")</li>";
    }
  }
}

function afficherRapportFinal() {
  let div = document.getElementById("reportContent");
  if (!div) return;
  let total = 0;
  let contenu = "<h3>--- Final Report ---</h3>";
  for (let i = 0; i < Taxis.length; i++) {
    let t = Taxis[i];
    contenu += "<p>Taxi " + t.id + ": " + t.totalRides + " rides, position " + t.position + "</p>";
    total += t.totalRides;
  }
  contenu += "<p><strong>Total rides:</strong> " + total + "</p>";
  div.innerHTML = contenu;
}
 
function TrouverTaxiDisponible(request) {
  let taxiProche = null;
  let distanceMin = null;
  for (let i = 0; i < Taxis.length; i++) {
    let taxi = Taxis[i];
    if (taxi.available === true) {
      let distance = Math.abs(taxi.position - request.position);
      if (distanceMin === null || distance < distanceMin) {
        distanceMin = distance;
        taxiProche = taxi;
      }
    }
  }
  return taxiProche;
}

function demarrerCourse(taxi, request) {
  let distance = Math.abs(taxi.position - request.position);
  console.log("→ Request", request.reqId, "at position", request.position, "→ Taxi", taxi.id, "assigned (distance:", distance + ")");
  taxi.available = false;
  taxi.timeRemaining = request.duration;
  taxi.position = request.position;
  taxi.totalRides += 1;
}


function traiterMinute() {
  console.log("Minute", currentTime + ":");

  for (let i = 0; i < Taxis.length; i++) {
    let taxi = Taxis[i];
    if (taxi.timeRemaining > 0) {
      taxi.timeRemaining -= 1;
      if (taxi.timeRemaining === 0) {
        taxi.available = true;
        console.log("→ Taxi", taxi.id, "finished ride");
        if (waitingQueue.length > 0) {
          let prochaine = waitingQueue.shift();
          console.log("→ Taxi", taxi.id, "takes Request", prochaine.reqId, "from queue.");
          demarrerCourse(taxi, prochaine);
        }
      }
    }
  }

  for (let i = 0; i < Requests.length; i++) {
    let req = Requests[i];
    if (req.time === currentTime) {
      let taxi = TrouverTaxiDisponible(req);
      if (taxi === null) {
        console.log("→ Request", req.reqId, "at position", req.position, "→ all taxis busy → added to queue.");
        waitingQueue.push(req);
      } else {
        demarrerCourse(taxi, req);
      }
    }
  }

  afficherTaxis();
  afficherFileAttente();

  let actif = false;
  for (let i = 0; i < Taxis.length; i++) {
    if (Taxis[i].timeRemaining > 0) actif = true;
  }

  if (waitingQueue.length === 0 && currentTime >= 10 && !actif) {
    clearInterval(timer);
    console.log("Minute 10:");
    console.log("All rides completed.");
    console.log("--- Final Report ---");
    for (let i = 0; i < Taxis.length; i++) {
      console.log("Taxi", Taxis[i].id + ":", Taxis[i].totalRides, "rides, position", Taxis[i].position);
    }
    console.log("Total rides:", Requests.length);
    afficherRapportFinal();
    simulationActive = false;
  }

  currentTime++;
}

document.getElementById("startButton").addEventListener("click", function () {
  if (!simulationActive) {
    simulationActive = true;
    currentTime = 0;
    waitingQueue = [];
    for (let i = 0; i < Taxis.length; i++) {
      Taxis[i].available = true;
      Taxis[i].timeRemaining = 0;
      Taxis[i].totalRides = 0;
      Taxis[i].position = [5, 12, 20][i];
    }
    document.getElementById("reportContent").innerHTML = "<p>Simulation running...</p>";
    afficherTaxis();
    afficherFileAttente();
    afficherRequests();
    calculerDistance();
    console.clear();
    console.log("=== Smart Taxi Dispatcher Simulation ===");
    timer = setInterval(traiterMinute, 1000);
  }
});

afficherTaxis();
afficherFileAttente();
afficherRequests();
calculerDistance();
