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

const controller = '<img class="controller" src="gamelogo/controller.svg" alt="" aria-hidden="true">';
// Edit this list to change the profiles, images, or launch destinations.
const profiles = [
  { name: 'Ice Drift', image: 'gamelogo/icedriftl.png', url: 'https://imperatoranton.github.io/severny-les/minus-34.html', color: '#385875' },
  { name: 'Gta V', image: 'gamelogo/gta.jpg', url: 'https://v2.fiveplay.lol/launcher.html', color: '#665347' },
  { name: 'Drift Day', image: 'gamelogo/dayshift.jpg', url: 'https://highvale.basicdough1.chatgpt.site/', color: '#574368' },
  { name: 'Need for Speed', image: 'gamelogo/nfs.png', url: 'https://web.nfsmwo.com/', color: '#78472e' },
  { name: 'Race City', image: 'gamelogo/chinedrift.png', url: 'https://shuto-edenfall.tokengremlin.chatgpt.site/', color: '#6a333b' },
  { name: 'F1 Race', image: 'gamelogo/f1car.png', url: 'https://browsergp.com/', color: '#823a39' },
  { name: 'Spiderman', image: 'gamelogo/spiderman.png', url: 'https://swingverse.org/', color: '#493c75' }
];
// Put images in background/ and update these paths to change the scenery.
const gameBackgrounds = {
  'Ice Drift': 'background/icecar.png',
  'Gta V': 'background/gta.png',
  'Drift Day': 'background/daydrift.png',
  'Need for Speed': 'background/nfs.jpg',
  'Race City': 'background/chinarace.png',
  'F1 Race': 'background/f1race.jpg',
  'Spiderman': 'background/spidermanback.jpeg'
};
const backgroundLayers = [...document.querySelectorAll('.game-background')];
let activeLayer = 0;
let backgroundRequest = 0;

function changeBackground(profile) {
  const request = ++backgroundRequest;
  const path = profile.add ? null : gameBackgrounds[profile.name];
  if (!path) {
    backgroundLayers.forEach(layer => layer.classList.remove('active'));
    return;
  }
  const image = new Image();
  image.onload = () => {
    if (request !== backgroundRequest) return;
    const nextLayer = 1 - activeLayer;
    backgroundLayers[nextLayer].style.backgroundImage = 'url(' + JSON.stringify(path) + ')';
    backgroundLayers[nextLayer].classList.add('active');
    backgroundLayers[activeLayer].classList.remove('active');
    activeLayer = nextLayer;
  };
  image.onerror = () => {
    if (request === backgroundRequest) backgroundLayers.forEach(layer => layer.classList.remove('active'));
  };
  image.src = path;
}
const users = document.querySelector('#users');
const launchEffect = document.querySelector('#launch-effect');
const addDialog = document.querySelector('#add-game-dialog');
const addForm = document.querySelector('#add-game-form');
const addError = document.querySelector('#add-game-error');
profiles.unshift({ name: 'Enjoy the games', add: true, color: '#ffffff26' });
try {
  const saved = JSON.parse(localStorage.getItem('customGames') || '[]');
  if (Array.isArray(saved)) {
    saved.forEach(game => {
      if (typeof game.name !== 'string' || typeof game.url !== 'string') return;
      try {
        const url = new URL(game.url);
        if (['http:', 'https:'].includes(url.protocol)) {
          profiles.push({ name: game.name, url: url.href, color: '#385875', custom: true });
        }
      } catch { /* Ignore invalid saved entries. */ }
    });
  }
} catch { /* Storage may be unavailable. */ }
let selected = 0;
let launching = false;

// Build each profile once so selection transitions remain smooth.
function renderProfile(profile, index) {
  const item = document.createElement('div');
  item.className = 'user';
  item.innerHTML = controller + '<button class="avatar-button" type="button">' +
    '<span class="avatar"><img alt=""></span><span class="name"></span></button>';
  const avatar = item.querySelector('.avatar');
  avatar.style.setProperty('--fallback', profile.color);
  if (profile.add) {
    const image = avatar.querySelector('img');
    image.src = 'gamelogo/controller.svg';
    avatar.classList.add('controller-avatar');
  } else if (profile.image) {
    const image = avatar.querySelector('img');
    image.addEventListener('error', () => { image.hidden = true; });
    image.src = profile.image;
  } else {
    avatar.querySelector('img').remove();
    avatar.textContent = profile.name.charAt(0).toUpperCase();
    avatar.classList.add('add-avatar');
  }
  item.querySelector('.name').textContent = profile.name;
  item.querySelector('.avatar-button').addEventListener('click', () => {
    if (selected === index) launch();
    else select(index);
  });
  users.append(item);
}
profiles.forEach(renderProfile);

function select(index) {
  selected = (index + profiles.length) % profiles.length;
  changeBackground(profiles[selected]);
  [...users.children].forEach((item, i) => {
    const active = i === selected;
    item.classList.toggle('selected', active);
    const button = item.querySelector('.avatar-button');
    button.setAttribute('aria-pressed', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  const item = users.children[selected];
  const rowBounds = users.getBoundingClientRect();
  const itemBounds = item.getBoundingClientRect();
  const inset = window.matchMedia('(max-width: 620px)').matches ? 36 : 48;
  if (itemBounds.left < rowBounds.left + inset) {
    users.scrollBy({ left: itemBounds.left - rowBounds.left - inset, behavior: 'smooth' });
  } else if (itemBounds.right > rowBounds.right - inset) {
    users.scrollBy({ left: itemBounds.right - rowBounds.right + inset, behavior: 'smooth' });
  }
}

// Touch scrolling is native. Support dragging the row with a mouse as well.
let dragStart = null;
let wasDragged = false;
users.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  dragStart = { x: event.clientX, scroll: users.scrollLeft };
  wasDragged = false;
});
window.addEventListener('pointermove', event => {
  if (!dragStart) return;
  const distance = event.clientX - dragStart.x;
  if (Math.abs(distance) > 5) {
    wasDragged = true;
    users.classList.add('dragging');
  }
  if (wasDragged) {
    event.preventDefault();
    users.scrollLeft = dragStart.scroll - distance;
  }
});
function finishDrag() {
  dragStart = null;
  users.classList.remove('dragging');
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
users.addEventListener('click', event => {
  if (wasDragged) {
    event.preventDefault();
    event.stopPropagation();
    wasDragged = false;
  }
}, true);

function launch() {
  if (launching) return;
  const profile = profiles[selected];
  if (profile.add) {
    addError.textContent = '';
    addDialog.showModal();
    return;
  }
  launching = true;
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
document.querySelector('#cancel-add').addEventListener('click', () => addDialog.close());
addForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = addForm.elements.name.value.trim();
  let url;
  try {
    url = new URL(addForm.elements.url.value);
    if (!name || !['https:', 'http:'].includes(url.protocol)) throw new Error();
  } catch {
    addError.textContent = 'Enter a game name and a valid web URL.';
    return;
  }
  const profile = { name, url: url.href, color: '#385875', custom: true };
  profiles.push(profile);
  renderProfile(profile, profiles.length - 1);
  saveGames();
  addForm.reset();
  addDialog.close();
  select(profiles.length - 1);
});

function saveGames() {
  try {
    localStorage.setItem('customGames', JSON.stringify(profiles.filter(p => p.custom)));
  } catch {
    addError.textContent = 'This browser could not save the game for future visits.';
  }
}

document.addEventListener('keydown', event => {
  if (launching || addDialog.open) return;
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
