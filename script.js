const modal = document.getElementById("gameModal");
const frame = document.getElementById("gameFrame");
const modalTitle = document.getElementById("modalTitle");

const games = {
  snake: { title: "Neon Snake", url: "games/snake.html" },
  memory: { title: "Yaddaş Rəngləri", url: "games/memory.html" },
  reaction: { title: "Refleks Testi", url: "games/reaction.html" }
};

document.querySelectorAll("[data-game]").forEach((button) => {
  button.addEventListener("click", () => {
    const game = games[button.dataset.game];
    modalTitle.textContent = game.title;
    frame.src = game.url;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", closeModal);
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  frame.src = "about:blank";
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active")?.classList.remove("active");
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".game-card").forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});
