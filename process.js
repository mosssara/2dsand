console.log("Script Run");

const canvas = document.getElementById("Playarea");
const ctx = canvas.getContext("2d");
let mouse_isdown = false;
let pos_x;
let pos_y;
let wide = 500;

let grid = Array.from({ length: wide }, () => Array(wide).fill(null));
ctx.fillStyle = "grey";
ctx.fillRect(0, 0, wide, wide);
document.addEventListener("mousedown", function () {
  mouse_isdown = true;
});

document.addEventListener("mouseup", function () {
  mouse_isdown = false;
});

canvas.addEventListener("mousemove", function (event) {
  const rect = canvas.getBoundingClientRect();
  pos_x = Math.floor((event.clientX - rect.left) * (wide / rect.width));

  pos_y = Math.floor((event.clientY - rect.top) * (wide / rect.height));
});

canvas.addEventListener("mouseleave", function (event) {
  pos_x = null;
  pos_y = null;
});
let select_mat = 1;
//1 = sand
//2 = water
//3 = brick/wall
//null = air
function mat_to_color(mat_type) {
  switch (mat_type) {
    case null:
      select_mat = null;
      ctx.fillStyle = "grey";
      break;
    case 1:
      select_mat = 1;
      ctx.fillStyle = "yellow";
      break;
    case 3:
      select_mat = 3;
      ctx.fillStyle = "black";
      break;
  }
}

function mat_button(mat_type) {
  select_mat = mat_type;
  console.log(mat_type);
  mat_to_color(mat_type);
}
let brushSize = 50;
function update_brushsize() {
  b_size = parseInt(document.getElementById("brushsize").value);
  brushSize = b_size;
}
let activeSand = new Map();
let sleepingSand = new Set();
const SLEEP_THRESHOLD = 3; // 3 blocked frames before sleeping

function wakeNeighbors(cur_x, cur_y) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = cur_x + dx;
      const ny = cur_y + dy;

      if (nx >= 0 && nx < wide && ny >= 0 && ny < wide && grid[ny][nx] === 1) {
        const key = `${nx},${ny}`;
        sleepingSand.delete(key);
        activeSand.set(key, 0);
      }
    }
  }
}

function placing(x, y) {
  mat_to_color(select_mat);

  const half = Math.floor(brushSize / 2);
  for (let j = y - half; j < y + half; j++) {
    for (let i = x - half; i < x + half; i++) {
      if (i >= 0 && i < wide && j >= 0 && j < wide) {
        grid[j][i] = select_mat;
        wakeNeighbors(i, j);

        const key = `${i},${j}`;
        if (select_mat === 1) {
          activeSand.set(key, 0);
          sleepingSand.delete(key);
        } else {
          activeSand.delete(key);
          sleepingSand.delete(key);
        }

        ctx.fillRect(i, j, 1, 1);
      }
    }
  }
}

function displacement(x, y) {
  ctx.fillStyle = "grey";
  ctx.fillRect(x, y, 1, 1);

  const key = `${x},${y}`;
  activeSand.delete(key);
  sleepingSand.delete(key);

  wakeNeighbors(x, y);
}

function sandmove(x, y, x_move, y_move) {
  grid[y_move][x_move] = 1;
  grid[y][x] = null;

  displacement(x, y);

  activeSand.set(`${x_move},${y_move}`, 0);
  wakeNeighbors(x_move, y_move);

  ctx.fillStyle = "yellow";
  ctx.fillRect(x_move, y_move, 1, 1);
}

function sand_physic_calculation() {
  ctx.fillStyle = "yellow";
  const scanDir = frameCount % 2 === 0 ? 1 : -1;

  const particles = [...activeSand.keys()].sort((a, b) => {
    const [ax, ay] = a.split(",").map(Number);
    const [bx, by] = b.split(",").map(Number);
    if (by !== ay) return by - ay;
    return (ax - bx) * scanDir;
  });

  for (const particle of particles) {
    if (!activeSand.has(particle)) continue;

    const [x, y] = particle.split(",").map(Number);

    if (grid[y][x] !== 1) {
      activeSand.delete(particle);
      continue;
    }

    if (y >= wide - 1) {
      sleepingSand.add(particle);
      activeSand.delete(particle);
      continue;
    }

    // 1. Try straight down
    if (grid[y + 1][x] === null) {
      sandmove(x, y, x, y + 1);
      continue;
    }

    // 2. Try random diagonal
    const firstDirection = Math.random() < 0.5 ? -1 : 1;
    const directions = [firstDirection, -firstDirection];
    let moved = false;

    for (const dx of directions) {
      const nx = x + dx;

      if (nx >= 0 && nx < wide && grid[y + 1][nx] === null) {
        sandmove(x, y, nx, y + 1);
        moved = true;
        break;
      }
    }

    // 3. Increment still counter; sleep after SLEEP_THRESHOLD frames
    if (!moved) {
      const stillFrames = (activeSand.get(particle) ?? 0) + 1;

      if (stillFrames >= SLEEP_THRESHOLD) {
        sleepingSand.add(particle);
        activeSand.delete(particle);
      } else {
        activeSand.set(particle, stillFrames);
      }
    }
  }
}

function wakeNeighbors(cx, cy) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = cx + dx;
      const ny = cy + dy;

      if (nx >= 0 && nx < wide && ny >= 0 && ny < wide && grid[ny][nx] === 1) {
        const key = `${nx},${ny}`;
        sleepingSand.delete(key);
        activeSand.set(key, 0);
      }
    }
  }
}
/*function draw(){ //same as physic cal but just for redraw canvas|| unused due to change how physic calculation too many time in a frame
    //ctx.fillStyle = "grey";
    //ctx.fillRect(0, 0, wide, wide);
    for(let y = wide-2 ;y >= 0;y--){
        for(let x = 0; x < wide; x++){
            if(grid[y][x] === 1){
                ctx.fillStyle = "yellow";
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }
}*/

let frameCount = 0;
let totalTime = 0;

function process() {
  if (
    mouse_isdown &&
    pos_x >= 0 &&
    pos_x < wide &&
    pos_y >= 0 &&
    pos_y < wide &&
    pos_x != null &&
    pos_y != null
  ) {
    placing(pos_x, pos_y);
  }

  const start = performance.now();

  sand_physic_calculation();

  const elapsed = performance.now() - start;

  totalTime += elapsed;
  frameCount++;

  if (frameCount >= 60) {
    console.log(
      "Average physics time:",
      (totalTime / frameCount).toFixed(3),
      "ms",
      "Active particles:",
      activeSand.size,
    );

    frameCount = 0;
    totalTime = 0;
  }

  requestAnimationFrame(process);
}
process();
