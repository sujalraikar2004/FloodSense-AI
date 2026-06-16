#!/usr/bin/env python3
"""
FloodSense AI Backend - Development Server
"""
import subprocess, sys, os

if __name__ == "__main__":
    os.chdir(os.path.dirname(__file__))
    subprocess.run([
        sys.executable, "-m", "uvicorn",
        "app.main:app",
        "--reload",
        "--host", "0.0.0.0",
        "--port", "8000",
        "--log-level", "info"
    ])
