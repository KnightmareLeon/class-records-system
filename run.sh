set -e

echo "🚀 Starting Vite (React) build watcher..."
cd src/client
npm run build -- --watch &
VITE_PID=$!

cd ..
cd ..

echo "🔥 Starting Flask server..."
flask run

echo "🛑 Stopping Vite watcher..."
kill $VITE_PID