# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

React template code provided by Vite: `npm create vite@latest ./`
After the template, remember to `npm install` before `npm run dev` to install the dependencies.

Additional package used to build the project:
```
# for tailwindcss:
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

npm install react-router-dom  

# for 3d model:
npm install @react-three/fiber
npm install @react-three/drei

npm install @react-spring/three      # for animation

npm install @emailjs/browser   # for email submission

npm i react-vertical-timeline-component # for About page's project timeline
```

# How to run this project:
Use Node.js 20.19+ (20.x) or 22.12+ and run `npm ci` to install the versions in `package-lock.json`.

use `npm run dev` to run the website locally (also during development)

After you've done with developing it, use `npm run build` to build a stable version.
You can find the version in dist folder, and you can use that to deploy the website to your domain.

# Deployment:
Refer to https://github.com/gitname/react-gh-pages

Package used: `npm install gh-pages --save-dev`

Then just `npm run deploy` (only need to do this for subsequent updates). This publishes the built site to `hrl-2024.github.io`, so it is served at https://hrl-2024.github.io/. The original project site stays at https://hrl-2024.github.io/3D-Website/.

After the first deploy, confirm the user site repo Settings --> Pages is set to deploy from the `main` branch, "/(root)".
