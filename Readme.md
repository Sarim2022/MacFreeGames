# Introducing MacFreeGames!

A console-inspired game hub where you can browse and launch browser games in seconds.

Check : https://sarim2022.github.io/MacFreeGames/

🌐 Hosted on GitHub Pages
✨ PS5-inspired interface
🕹️ Community game contributions
💻 Designed for desktop browsers
A simple game launcher hosted on GitHub Pages. Browse the High graphics browser games, select a game, and launch the game. The launcher is best experienced on a PC.


## Contributing a game

Contributions are welcome. To suggest a game for the hub, follow these steps.

1. **Fork the repository** using the **Fork** button on GitHub.
2. **Create a branch** in your fork for your addition, such as `add-game-name`.
3. **Add the game** to the `profiles` array in `script.js`. Include a name, image path, game URL, and fallback color. Place the game’s profile image in `gamelogo/` and use a unique filename.
4. **Update [gamelinks.md](gamelinks.md)** with the game name and URL.
5. **Test your changes** by opening `index.html` in your browser. Check that the image appears, the game can be selected, and the launch button opens the correct page.
6. **Commit and push** your changes to your fork. Use a descriptive commit message such as `Add Game Name to launcher`.
7. **Open a pull request** from your branch to this repository. Describe the game and the checks you performed.

The repository owner will review your pull request. Once approved, it can be merged into the main branch and published through GitHub Pages.

### Example game entry

Add an object to the `profiles` array in `script.js`, separating entries with commas.

```js
{ name: 'Game Name', image: 'gamelogo/game-name.jpg', url: 'https://example.com/game', color: '#385875' }
```

### Adding a profile image

Save the game’s profile image in `gamelogo/`, for example `gamelogo/game-name.jpg`. Use that exact relative path in the profile’s `image` field. JPG, PNG, and SVG files can be used. Choose an image you have permission to include. The fallback color is shown if the image cannot load.

Use a working, publicly accessible game URL.
