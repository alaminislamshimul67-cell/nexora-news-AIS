const today = new Date();
document.getElementById("today").textContent = today.toLocaleDateString("en-US", {weekday:"long", year:"numeric", month:"long", day:"numeric"});
document.getElementById("year").textContent = today.getFullYear();

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

// Duplicate ticker content so the loop remains seamless on wide and narrow screens.
["headlineTrack", "breakingTrack"].forEach(id => {
  const track = document.getElementById(id);
  track.innerHTML += track.innerHTML;
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {threshold: 0.12});
document.querySelectorAll(".reveal").forEach(item => observer.observe(item));

document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  document.getElementById("formMessage").textContent = "Thanks for your interest! Newsletter signup is a demo until connected to an email service.";
  event.target.reset();
});
