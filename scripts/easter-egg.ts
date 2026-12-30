const min_interval = 10;
const max_interval = 20;
const duration = 0.5;

async function init_easteregg() {
  const overlay = document.querySelector<HTMLElement>("#easter-egg")!;
  if (!overlay) return;
  var audio = new Audio("public/easter-egg.mp3")

  while (true) {
    // Wait random time between min and max interval
    await sleep(random_interval() * 1000)

    // Show easter egg
    overlay.style.display = "block";

    audio.play();

    // wait for duration
    await sleep(duration * 1000)

    // hide it
    overlay.style.display = "none";
  }
}

function random_interval() {
  const max_randomized_part = max_interval - min_interval;
  return Math.random() * max_randomized_part + min_interval;
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

init_easteregg();
