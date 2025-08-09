const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const emojiTextInput = document.getElementById("emojiText");
const motionSelect = document.getElementById("motionSelect");
const speedRange = document.getElementById("speedRange");
const speedValueLabel = document.getElementById("speedValue");
const colorPaletteDiv = document.getElementById("colorPalette");
const toggleAnimBtn = document.getElementById("toggleAnimBtn");
const downloadBtn = document.getElementById("downloadBtn");

const canvasSize = 128;

const paletteColors = [
  "#037Ef3", "#F3F4F7", "#CACCD1", "#52565E",
  "#FFC845", "#F48924", "#F85A40", "#00C16E",
  "#0CB9C1", "#7552CC"
];

let animating = true;
let animationStartTime = 0;
let elapsedTime = 0;

let speedLevels = [1200, 800, 500, 300, 150]; // ms per cycle
let currentSpeedIndex = 2;

let currentMotion = "zoomIn";
let currentColor = paletteColors[0];
let currentText = emojiTextInput.value;

let animationFrameId;

// 初期カラーパレット表示と選択機能
paletteColors.forEach((color, idx) => {
  const sq = document.createElement("div");
  sq.className = "colorSquare" + (idx === 0 ? " selected" : "");
  sq.style.backgroundColor = color;
  sq.title = color;
  sq.addEventListener("click", () => {
    document.querySelectorAll(".colorSquare").forEach(el => el.classList.remove("selected"));
    sq.classList.add("selected");
    currentColor = color;
    animationStartTime = performance.now();
  });
  colorPaletteDiv.appendChild(sq);
});

// 入力テキスト変更時の処理
emojiTextInput.addEventListener("input", (e) => {
  currentText = e.target.value || "😊";
  animationStartTime = performance.now();
});

// モーション選択時
motionSelect.addEventListener("change", (e) => {
  currentMotion = e.target.value;
  animationStartTime = performance.now();
});

// 速度変更時
speedRange.addEventListener("input", (e) => {
  currentSpeedIndex = parseInt(e.target.value, 10) - 1;
  speedValueLabel.textContent = e.target.value;
  animationStartTime = performance.now();
});

// アニメーションの開始・停止切り替え
toggleAnimBtn.addEventListener("click", () => {
  animating = !animating;
  toggleAnimBtn.textContent = animating ? "Pause Animation" : "Play Animation";
  animationStartTime = performance.now() - elapsedTime;
  if (animating) {
    startAnimation();
  } else {
    cancelAnimationFrame(animationFrameId);
  }
});

// 画像ダウンロード
downloadBtn.addEventListener("click", () => {
  canvas.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "emoji.png";
    a.click();
    URL.revokeObjectURL(a.href);
  });
});

function clearCanvas() {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
}

function drawBackground() {
  ctx.fillStyle = currentColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);
}

function drawTextCentered(x, y, scale = 1, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // フォントサイズ調整(最大60px)
  let fontSize = 60;
  ctx.font = `${fontSize}px "Segoe UI Emoji", "Noto Color Emoji", "Apple Color Emoji", sans-serif`;

  // fillは白、strokeは黒でエッジを際立たせる（調整可）
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.strokeText(currentText, 0, 0);
  ctx.fillText(currentText, 0, 0);

  ctx.restore();
}

// モーションアニメーション
function animate(timestamp) {
  if (!animationStartTime) animationStartTime = timestamp;
  elapsedTime = timestamp - animationStartTime;

  clearCanvas();
  drawBackground();

  let progress = (elapsedTime % speedLevels[currentSpeedIndex]) / speedLevels[currentSpeedIndex];
  let centerX = canvasSize / 2;
  let centerY = canvasSize / 2;

  switch (currentMotion) {
    case "zoomIn":
      {
        let scale = 0.8 + 0.4 * Math.abs(Math.sin(progress * 2 * Math.PI));
        drawTextCentered(centerX, centerY, scale);
      }
      break;

    case "zoomOut":
      {
        let scale = 1.2 - 0.4 * Math.abs(Math.sin(progress * 2 * Math.PI));
        drawTextCentered(centerX, centerY, scale);
      }
      break;

    case "swingLR":
      {
        let angle = 0.1 * Math.sin(progress * 2 * Math.PI);
        drawTextCentered(centerX, centerY, 1, angle);
      }
      break;

    case "falling":
      {
        let fallY = (progress * canvasSize * 1.5) % canvasSize;
        let swayX = 10 * Math.sin(progress * 4 * Math.PI);
        drawTextCentered(centerX + swayX, fallY, 1);
      }
      break;

    case "swayVertical":
      {
        let offsetY = 5 * Math.sin(progress * 2 * Math.PI);
        drawTextCentered(centerX, centerY + offsetY, 1);
      }
      break;

    case "splitFade":
      {
        let fadeProgress = Math.min(progress * 2, 1);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, centerX, canvasSize);
        ctx.clip();
        ctx.globalAlpha = 1 - fadeProgress;
        drawTextCentered(centerX - fadeProgress * centerX, centerY);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(centerX, 0, centerX, canvasSize);
        ctx.clip();
        ctx.globalAlpha = 1 - fadeProgress;
        drawTextCentered(centerX + fadeProgress * centerX, centerY);
        ctx.restore();
      }
      break;

    case "rotate":
      {
        let angle = progress * 2 * Math.PI;
        drawTextCentered(centerX, centerY, 1, angle);
      }
      break;

    default:
      drawTextCentered(centerX, centerY, 1);
  }

  if (animating) {
    animationFrameId = requestAnimationFrame(animate);
  }
}

function startAnimation() {
  if (!animating) return;
  animationFrameId = requestAnimationFrame(animate);
}

startAnimation();
