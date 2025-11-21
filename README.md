# sd01_simple_robot

## Environment SetUp (the following setup is for Linux OS)

- **Python**:
  1. Interpreter: Python3
  2. Virtual environment (for isolated environment creation): Python3-venv
     - To create:
       ```bash
       python3 -m venv path/[name-environment]
       ```
     - Activate:
       ```bash
       source path/[name-environment]/bin/activate
       ```
  3. Package manager: pip
Command:
     ```bash
     sudo apt install python3 python3-venv python3-pip -y
     ```

- **AI models**:
  1. Decision model (just install Ollama then specify the model when querying)
     - Model: tinyllama from Ollama
     - Command:
       ```bash
       curl -fsSL https://ollama.com/install.sh | sh
       ```

- **Python packages**:
  1. gpiozero (for motor control)
    - Command:
     ```bash
     pip3 install gpiozero
     ```
- **MOSQUITTO Server**

- **WEBRTC Framework**

- **Reverse Proxy**

- **Security Certificates**



## Developer Setup (Windows)

Open terminal in your base directory and run the following:

1. if python not installed:
     winget install -e --id Python.Python.3.12

2. setup virutal-environment, install requirements:
     py -3.12 -m venv .venv
     .\.venv\Scripts\Activate.ps1
     pip install -r requirements.txt


