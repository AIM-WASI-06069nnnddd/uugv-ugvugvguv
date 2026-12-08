// Placeholder for the main demo feature.
// Right now it just echoes what you type, to prove the page works.
const form = document.getElementById("demo-form");
const input = document.getElementById("demo-input");
const output = document.getElementById("demo-output");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  output.textContent = text ? `You typed: "${text}"` : "Type something first!";
});
