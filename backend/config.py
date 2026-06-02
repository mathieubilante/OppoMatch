import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Configuration de base"""
    DEBUG = os.getenv('DEBUG', 'False') == 'True'
    FLASK_ENV = os.getenv('FLASK_ENV', 'production')
    
    # Database
    DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///oppomatch.db')
    CHAT_PERSISTENCE = os.getenv('CHAT_PERSISTENCE', 'json')
    
    # API Keys
    ANTHROPIC_API_KEY = os.getenv('ANTHROPIC_API_KEY')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'dev-secret-key')
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5173,http://localhost:3000').split(',')
    
    # WebSocket
    ENABLE_SOCKET_IO = os.getenv('ENABLE_SOCKET_IO', 'True') == 'True'
    WS_PORT = int(os.getenv('WS_PORT', 5000))
    
    # File Upload
    MAX_FILE_SIZE = int(os.getenv('MAX_FILE_SIZE', 5242880))  # 5MB default
    UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', 'uploads')
    ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'txt'}
    
    @staticmethod
    def allowed_file(filename):
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

class DevelopmentConfig(Config):
    """Configuration de développement"""
    DEBUG = True
    FLASK_ENV = 'development'

class ProductionConfig(Config):
    """Configuration de production"""
    DEBUG = False
    FLASK_ENV = 'production'

class TestingConfig(Config):
    """Configuration de test"""
    TESTING = True
    DATABASE_URL = 'sqlite:///:memory:'

# Sélectionner la configuration
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}

# Obtenir la config active
active_config = config.get(os.getenv('FLASK_ENV', 'development'), DevelopmentConfig)
