# MSMath Rasch Test (Netlify)

## Run locally
```bash
npm install
npm run dev
```

## Add question images
Put `1.jpg ... 45.jpg` into `public/questions/`.

## Deploy
Push to GitHub and connect with Netlify.
Build: `npm run build`, Publish: `dist`, Functions: `netlify/functions`.

Notes:
- Answers are stored in Netlify Blobs under store `msmath`.
- The result can change when `config/current.json` is updated (Rasch recalibration).
