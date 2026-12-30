console.log("APEX diagnostic started");

document.body.style.background = "#080808";

const canvas = document.querySelector("#carCanvas");

if (canvas) {
  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  ctx.fillStyle = "#080808";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ff2525";
  ctx.font = "bold 42px Arial";
  ctx.fillText("APEX-001", 30, 100);

  ctx.fillStyle = "white";
  ctx.font = "16px Arial";
  ctx.fillText("JAVASCRIPT IS WORKING", 30, 140);
} else {
  document.body.innerHTML = `
    <h1 style="color:red;padding:30px">
      CANVAS NOT FOUND
    </h1>
  `;
}

const status = document.createElement("div");
status.textContent = "DIAGNOSTIC: APP.JS EXECUTED";
status.style.cssText = `
  position:fixed;
  bottom:20px;
  left:20px;
  z-index:999999;
  color:#00ff88;
  background:#111;
  padding:15px;
  font: bold 14px Arial;
`;
document.body.appendChild(status);
