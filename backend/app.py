from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "Akshara Nidhi Backend is running!"


if __name__ == "__main__":
    app.run(debug=True)