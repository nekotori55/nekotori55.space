function easteregg() {
  const overlay = document.querySelector<HTMLElement>("#easter-egg")!;

  if (!overlay) return;

  function showEasterEgg() {
    overlay.style.display = "block";

    setTimeout(() => {
      overlay.style.display = "none";

      const interval = (Math.random() * 10 + 5) * 1000;
      setTimeout(showEasterEgg, interval);

    }, 700);
  }

  const interval = (Math.random() * 10 + 5) * 1000;
  setTimeout(showEasterEgg, interval);
}

easteregg();
