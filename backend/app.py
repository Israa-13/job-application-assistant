from flask import Flask
from flask_cors import CORS
from config import Config
from routes.analyze import analyze_bp


def create_app():
    Config.validate()

    app = Flask(__name__)
    app.config.from_object(Config)

    # Allow requests from the React dev server (and later, Vercel)
    CORS(app, origins=[Config.FRONTEND_URL])

    # Register blueprints
    app.register_blueprint(analyze_bp, url_prefix="/api")

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(
        host="0.0.0.0",
        port=Config.FLASK_PORT,
        debug=(Config.FLASK_ENV == "development"),
    )