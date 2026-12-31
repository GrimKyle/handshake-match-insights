# GitHub Pages

The live site serves the contents of demo/ at the root of the gh-pages branch. The snapshot skips API calls on github.io and uses the same scoring rules locally. Server coaching is available only with a separately configured backend.

After updating and testing the standalone demo/index.html, commit it on main and run the following commands.

```sh
git push origin main
git subtree push --prefix demo origin gh-pages
```

The Vite build and the standalone snapshot are separate. Changes to frontend/src alone will leave the published snapshot unchanged.
