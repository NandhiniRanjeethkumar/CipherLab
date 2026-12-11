# CipherLab — Classical Cryptography Workbench

A browser-based educational lab for experimenting with classical ciphers. CipherLab is built with React, Vite, JavaScript, Chart.js, and Lucide React. Cipher operations run locally in your browser; operation history is stored in localStorage.

## Features

- Caesar cipher encryption and decryption with shifts from 0 to 25
- Vigenère cipher encryption and decryption using a repeating keyword
- Caesar brute force across all 26 possible shifts
- Interactive A–Z frequency analysis chart
- Local operation history with copy and delete controls
- Responsive dashboard and educational cipher explanations

## Run locally

```sh
npm install
npm run dev
```

Run a production build with `npm run build`, or check source with `npm run lint`.

These classical ciphers are for learning only and should not be used to protect sensitive information.
