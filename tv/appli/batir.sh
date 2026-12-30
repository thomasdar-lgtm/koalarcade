cd "$(dirname "$0")" && npx esbuild src/main.js --bundle --minify --target=chrome120 --loader:.webp=dataurl --loader:.mp3=binary --outfile=app/app.js
