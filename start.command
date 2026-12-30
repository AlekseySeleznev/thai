#!/bin/sh
# Double-click: opens the Thai app in the browser. Close the window to stop.
cd "$(dirname "$0")" && exec /usr/bin/python3 serve.py
