# City of Shops

A shop tycoon game for the browser. This is the published copy, and it opens with a password.

- `index.html` is the password page. It decrypts the game in the browser and starts it.
- `game.enc` is the game, encrypted with AES-256-GCM. The key comes from the password through PBKDF2.
- `tools/encrypt.mjs` makes a new `game.enc` from a new build of the game.

This repository is public, so never commit the password or the unencrypted game.

## Publish a new build

```sh
read -rs GAME_PASSWORD && export GAME_PASSWORD
node tools/encrypt.mjs path/to/game.html
```

Then commit `game.enc`. With the same password, devices that remember it open the new build without asking again.
Players' progress stays in their own browser and carries over.
