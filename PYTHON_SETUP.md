# How to Install Python (Windows) 🐍

To run the **InterviBot AI Engine**, you need Python installed on your computer. Follow these simple steps:

## 1. Download Python
1. Go to the official website: **[python.org/downloads](https://www.python.org/downloads/windows/)**
2. Click the yellow button that says **"Download Python 3.12.x"** (any version 3.10 or higher is fine).

## 2. Run the Installer (**CRITICAL STEP**)
1. Open the downloaded `.exe` file.
2. **IMPORTANT**: At the bottom of the installer window, check the box that says:
   ✅ **"Add Python.exe to PATH"**
   *(If you miss this, the computer won't know where Python is!)*
3. Click **"Install Now"**.

## 3. Verify Installation
1. Open a **new** command prompt (type `cmd` in your Start menu).
2. Type the following and press Enter:
   ```cmd
   python --version
   ```
3. If you see something like `Python 3.12.x`, you're good to go!

---

## 4. Setup InterviBot AI Engine
Now that Python is installed, you need to install the specific tools InterviBot uses.

1. Open your terminal in the `intervibot/ai-engine` folder.
2. Run this command to install the requirements:
   ```cmd
   pip install -r requirements.txt
   ```
3. Once completed, you can start the AI Engine with:
   ```cmd
   python app/main.py
   ```

---

## 5. Setting up VS Code (Recommended)
VS Code makes it very easy to manage Python.

1.  **Install the Python Extension**:
    - Open VS Code.
    - Click on the **Extensions** icon (looks like 4 squares) or press `Ctrl+Shift+X`.
    - Search for **"Python"** and install the one made by **Microsoft**.

2.  **Open the AI Engine**:
    - Go to `File` > `Open Folder...` and select `c:\ai prj\intervibot\ai-engine`.

3.  **Select the Python Interpreter**:
    - Press `Ctrl+Shift+P`.
    - Type **"Python: Select Interpreter"**.
    - Choose the version you just installed (e.g., `Python 3.12.x`).

4.  **Use the Terminal in VS Code**:
    - Press ``Ctrl+` `` (backtick) to open the terminal.
    - Now you can run the commands from Step 4 here!

---

## 🚀 Final Step: Start Everything
With Python installed, you can now use the one-click launcher from the main `intervibot` folder:

1. Double-click **`start_all.bat`**
2. **Refresh your browser** to [http://127.0.0.1:5173/](http://127.0.0.1:5173/)
3. Start your AI Interview! 🎤🤖
