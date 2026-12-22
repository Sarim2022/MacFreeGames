// Seed the decorative lights once so the scene remains inexpensive to render.
const scene = document.querySelector('#scene');
for (let i = 0; i < 48; i++) {
  const light = document.createElement('i');
  light.className = 'particle';
  const size = 1 + Math.random() ** 3 * 6;
  const values = {
    size: size + 'px', x: Math.random() * 100 + '%', y: Math.random() * 95 + '%',
    blur: size > 4 ? '2px' : '.4px', alpha: .3 + Math.random() * .45,
    duration: 14 + Math.random() * 19 + 's', delay: -Math.random() * 30 + 's',
    travel: 25 + Math.random() * 80 + 'px'
  };
  for (const [key, value] of Object.entries(values)) light.style.setProperty('--' + key, value);
  scene.append(light);
}

const controller = '<svg class="controller" viewBox="0 0 40 26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M11 5h18c4 0 6 4 7 8l2 7c1 5-4 6-7 2l-4-5H13l-4 5c-3 4-8 3-7-2l2-7c1-4 3-8 7-8Z"/><path d="M10 9v7m-3-3.5h6M27 10h1m3 4h1"/></svg>';
// Edit this list to change the profiles, images, or launch destinations.
const profiles = [
  { name: 'IceCar', image: 'gamelogo/icedrift.jpg', url: 'https://imperatoranton.github.io/severny-les/minus-34.html', color: '#385875' },
  { name: 'Gta 5', image: 'gamelogo/gta.jpg', url: 'https://v2.fiveplay.lol/launcher.html', color: '#665347' },
  { name: 'Dayshift', image: 'gamelogo/dayshift.jpg', url: 'https://highvale.basicdough1.chatgpt.site/', color: '#574368' }
];
const users = document.querySelector('#users');
const launchEffect = document.querySelector('#launch-effect');
let selected = 0;
let launching = false;

// Build each profile once so selection transitions remain smooth.
profiles.forEach((profile, index) => {
  const item = document.createElement('div');
  item.className = 'user';
  item.innerHTML = controller + '<button class="avatar-button" type="button">' +
    '<span class="avatar"><img alt=""></span><span class="name"></span></button>';
  const avatar = item.querySelector('.avatar');
  const image = avatar.querySelector('img');
  avatar.style.setProperty('--fallback', profile.color);
  image.addEventListener('error', () => { image.hidden = true; });
  image.src = profile.image;
  item.querySelector('.name').textContent = profile.name;
  item.querySelector('.avatar-button').addEventListener('click', () => {
    if (selected === index) launch();
    else select(index);
  });
  users.append(item);
});

function select(index) {
  selected = (index + profiles.length) % profiles.length;
  [...users.children].forEach((item, i) => {
    const active = i === selected;
    item.classList.toggle('selected', active);
    const button = item.querySelector('.avatar-button');
    button.setAttribute('aria-pressed', String(active));
    button.tabIndex = active ? 0 : -1;
  });
}

function launch() {
  if (launching) return;
  launching = true;
  const profile = profiles[selected];
  launchEffect.hidden = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Let the controller expand before opening the selected game.
  setTimeout(() => {
    try {
      window.open(profile.url, '_blank', 'noopener');
    } finally {
      launchEffect.hidden = true;
      launching = false;
    }
  }, reducedMotion ? 0 : 850);
}

document.querySelector('#start').addEventListener('click', launch);

document.addEventListener('keydown', event => {
  if (launching) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const moveFocus = event.target.closest('.avatar-button');
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
    if (moveFocus) users.children[selected].querySelector('.avatar-button').focus();
  } else if (event.key === 'Enter' && event.target.tagName !== 'BUTTON') {
    event.preventDefault();
    launch();
  }
});
select(0);
