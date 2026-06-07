const API = "https://script.google.com/macros/s/AKfycbxKmonvLFKo8e0_h4cniY1nCGd0xJrH8TJFxBePPCWCJjN3ADYsxM6NMWjxnUdWo0vLkA/exec";

const names = ["Danji", "Kei", "Ducky"];

let lastData = null;

// SEND DATA TO SHEETS
async function send(data){
  await fetch(API, {
    method: "POST",
    body: JSON.stringify(data)
  });

  load();
}

// SIGN IN
function signIn(name){
  send({
    player:name,
    action:"IN",
    timeIn: new Date().toISOString()
  });
}

// SIGN OUT
function signOut(name){
  let hours = prompt("Enter hours worked:");
  send({
    player:name,
    action:"OUT",
    hours:Number(hours)
  });
}

// STAR CHANGE
function addStars(name, value){
  send({
    player:name,
    action:"STAR",
    value:value
  });
}

// LOAD DATA (NO LOOP BUG FIXED)
async function load(){

  try {
    const res = await fetch(API);
    const data = await res.json();

    if(!data || !data.players) return;

    // prevent useless rerender spam
    if(JSON.stringify(data) === JSON.stringify(lastData)){
      return;
    }

    lastData = data;

    document.getElementById("currentStars").innerText =
      data.currentStars || 0;

    renderPlayers(data.players);

  } catch (err) {
    console.log("Load error:", err);
  }
}

// RENDER UI
function renderPlayers(players){

  const container = document.getElementById("players");
  container.innerHTML = "";

  names.forEach(name => {

    const p = players[name];

    container.innerHTML += `
      <div class="card">

        <div class="name">${name}</div>
        <div>${p.online ? "🟢 Online" : "🔴 Offline"}</div>

        <div class="stats">
          <div class="box">Stars: ${p.totalStars}</div>
          <div class="box">Session: ${p.sessionStars}</div>
          <div class="box">Hours: ${p.totalHours.toFixed(2)}</div>
        </div>

        <button class="in" onclick="signIn('${name}')">Sign In</button>
        <button class="out" onclick="signOut('${name}')">Sign Out</button>

        <br><br>

        <button class="minus" onclick="addStars('${name}',-4)">-4</button>
        <button class="minus" onclick="addStars('${name}',-3)">-3</button>
        <button class="minus" onclick="addStars('${name}',-2)">-2</button>
        <button class="minus" onclick="addStars('${name}',-1)">-1</button>

        <button class="plus" onclick="addStars('${name}',1)">+1</button>
        <button class="plus" onclick="addStars('${name}',2)">+2</button>
        <button class="plus" onclick="addStars('${name}',3)">+3</button>
        <button class="plus" onclick="addStars('${name}',4)">+4</button>

      </div>
    `;
  });
}

// START
load();