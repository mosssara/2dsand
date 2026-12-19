console.log("Script Run");

const canvas = document.getElementById("Playarea");
const ctx = canvas.getContext("2d");
let mouse_isdown = false;
let pos_x;
let pos_y;
let wide = 500;
canvas.clientWidth = wide;
canvas.clientHeight = wide;
let grid = Array.from({ length: wide }, () => Array(wide).fill(null));
let activepixel_now = {};
let activepixel_next = {};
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
  pos_x = Math.floor(event.clientX - rect.left);
  pos_y = Math.floor(event.clientY - rect.top);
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
function update_canvas_size() {
  let size = parseInt(document.getElementById("windowsize").value);
  ctx.reset();
  grid = Array.from({ length: size }, () => Array(size).fill(null));
  wide = size;
  canvas.width = size;
  canvas.height = size;
  ctx.fillStyle = "rgba(0, 0, 0, 0)";
  ctx.fillRect(0, 0, size, size);
}
function mat_button(mat_type) {
  select_mat = mat_type;
  console.log(mat_type);
  mat_to_color(mat_type);
}
let brushSize = 50;
function update_brushsize() {
  let bs = parseInt(document.getElementById("brushsize").value);
  brushSize = bs;
}
function placing(x, y) {
  for (
    let j = y - Math.max(Math.floor(brushSize / 2), 1);
    j < y + Math.max(Math.floor(brushSize / 2), 1);
    j++
  ) {
    //I am such a terrible person
    for (
      let i = x - Math.max(Math.floor(brushSize / 2), 1);
      i < x + Math.max(Math.floor(brushSize / 2), 1);
      i++
    ) {
      if (i >= 0 && i < wide && j >= 0 && j < wide) {
        mat_to_color(select_mat);
        const k = j * wide + i;
        if (select_mat === null) delete activepixel_now[k];
        else activepixel_now[k] = select_mat; //J IS A DUCKING Y
          ctx.fillRect(i, j, 1, 1);
      }
    }
  }
}

function displacement(x, y) {
  //god forbid clearrect exist i already this make it so much better than using fillstyle to clear sand
  ctx.clearRect(x, y, 1, 1);
}
function get_map(){
  console.log(activepixel_now)
}
function sandmove(x, y, x_move, y_move) {
  activepixel_now[y_move * wide + x_move] = 1;
  delete activepixel_now[y * wide + x];
  displacement(x, y);
  ctx.fillRect(x_move, y_move, 1, 1);
}

function sand_physic_calculation() {
  ctx.fillStyle = "yellow";
  for (let y = wide - 2; y >= 0; y--) {
    const leftFirst = Math.random() < 0.5;
    for (let n = 0; n < wide; n++) {
      const x = leftFirst ? n : wide - 1 - n;
      if (activepixel_now[y * wide + x] !== 1) continue; // air or wall

      const below = (y + 1) * wide + x;
      if (activepixel_now[below] === undefined) {
        sandmove(x, y, x, y + 1);
        continue;
      }

      const left = x > 0 && activepixel_now[below - 1] === undefined;
      const right = x < wide - 1 && activepixel_now[below + 1] === undefined;
      if (left && right) sandmove(x, y, leftFirst ? x - 1 : x + 1, y + 1);
      else if (left) sandmove(x, y, x - 1, y + 1);
      else if (right) sandmove(x, y, x + 1, y + 1);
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
    //ctx.fillRect(pos_x,pos_y,1,1)
    placing(pos_x, pos_y);
  }
  sand_physic_calculation();
  
  requestAnimationFrame(process);
}
process();
