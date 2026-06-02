import os
import uuid
import requests
import json
import sqlite3
import re
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory, Response
from flask_cors import CORS
 

app = Flask(__name__, static_folder='../frontend/dist', static_url_path='/')
CORS(app)

users = {}
profiles = {}
preferences = {}
tokens = {}
chat_history = {}
ANTHROPIC_API_KEY = os.getenv('ANTHROPIC_API_KEY')
CHAT_PERSISTENCE = os.getenv('CHAT_PERSISTENCE', 'json')  # 'json' or 'sqlite'
CHAT_FILE = os.path.join(os.path.dirname(__file__), 'chat_history.json')
CHAT_DB = os.path.join(os.path.dirname(__file__), 'chat_history.db')

JOBS_DATA = [
    # LOCAL JOBS - Afrique de l'Ouest
    {"id": 1, "title": "Développeur Full Stack", "company": "TechNova", "location": "Lomé, Togo 🇹🇬", "type": "CDI", "salary": "15 000 – 25 000 XOF/mois", "match": 94, "tags": ["React", "Node.js", "MongoDB"], "logo": "TN", "color": "#6C63FF", "desc": "Rejoins une startup en pleine croissance et travaille sur des solutions web transversales.", "scope": "local"},
    {"id": 2, "title": "UX/UI Designer", "company": "DesignHub", "location": "Accra, Ghana 🇬🇭", "type": "CDI", "salary": "12 000 – 18 000 GHS/mois", "match": 87, "tags": ["Figma", "Prototyping", "Motion"], "logo": "DH", "color": "#FF6B6B", "desc": "Crée des expériences digitales impactantes pour des marques locales.", "scope": "local"},
    {"id": 3, "title": "Data Analyst", "company": "FinSmart", "location": "Dakar, Sénégal 🇸🇳", "type": "CDI", "salary": "18 000 – 28 000 XOF/mois", "match": 81, "tags": ["Python", "SQL", "PowerBI"], "logo": "FS", "color": "#00C9A7", "desc": "Participe à l'analyse de données financières stratégiques.", "scope": "local"},
    {"id": 4, "title": "Chef de Projet IT", "company": "GlobalSys", "location": "Ouagadougou, Burkina Faso 🇧🇫", "type": "CDI", "salary": "16 000 – 26 000 XOF/mois", "match": 78, "tags": ["Agile", "Scrum", "Jira"], "logo": "GS", "color": "#FFBE9F", "desc": "Pilote des projets d'infrastructure IT.", "scope": "local"},
    {"id": 5, "title": "Backend Developer Python", "company": "CloudTech", "location": "Abidjan, Côte d'Ivoire 🇨🇮", "type": "CDI", "salary": "20 000 – 30 000 XOF/mois", "match": 89, "tags": ["Python", "Django", "PostgreSQL"], "logo": "CT", "color": "#7C3AED", "desc": "Développe des APIs robustes pour la plateforme cloud.", "scope": "local"},
    {"id": 6, "title": "Frontend React Specialist", "company": "WebVision", "location": "Bamako, Mali 🇲🇱", "type": "CDI", "salary": "14 000 – 22 000 XOF/mois", "match": 85, "tags": ["React", "TypeScript", "Tailwind"], "logo": "WV", "color": "#EC4899", "desc": "Construis des interfaces utilisateur modernes et performantes.", "scope": "local"},
    
    # NATIONAL JOBS - Afrique
    {"id": 7, "title": "Senior Full Stack Developer", "company": "AfricaTech", "location": "Lagos, Nigeria 🇳🇬", "type": "CDI", "salary": "$3,000 – $4,500/mois", "match": 92, "tags": ["React", "Node.js", "AWS"], "logo": "AT", "color": "#F59E0B", "desc": "Rejoins une équipe de 50+ développeurs et pilote nos produits phares.", "scope": "national"},
    {"id": 8, "title": "DevOps Engineer", "company": "CloudAfrica", "location": "Johannesburg, Afrique du Sud 🇿🇦", "type": "CDI", "salary": "$2,800 – $4,000/mois", "match": 88, "tags": ["Docker", "Kubernetes", "CI/CD"], "logo": "CA", "color": "#06B6D4", "desc": "Gère l'infrastructure cloud pour des milliers d'utilisateurs.", "scope": "national"},
    {"id": 9, "title": "Product Manager", "company": "AfricanStartup", "location": "Nairobi, Kenya 🇰🇪", "type": "CDI", "salary": "$2,500 – $3,800/mois", "match": 83, "tags": ["Product", "Strategy", "Analytics"], "logo": "AS", "color": "#EF4444", "desc": "Définis la stratégie produit pour le marché africain.", "scope": "national"},
    {"id": 10, "title": "Machine Learning Engineer", "company": "AI Solutions", "location": "Casablanca, Maroc 🇲🇦", "type": "CDI", "salary": "$3,200 – $4,800/mois", "match": 91, "tags": ["Python", "TensorFlow", "MLOps"], "logo": "AIS", "color": "#8B5CF6", "desc": "Développe des modèles IA pour des solutions d'impact social.", "scope": "national"},
    {"id": 11, "title": "QA Automation Lead", "company": "TestPro Africa", "location": "Kigali, Rwanda 🇷🇼", "type": "CDI", "salary": "$2,200 – $3,500/mois", "match": 80, "tags": ["Selenium", "TestNG", "CI/CD"], "logo": "TPA", "color": "#10B981", "desc": "Assure la qualité des produits auprès de millions d'utilisateurs.", "scope": "national"},
    {"id": 12, "title": "UX/UI Designer Lead", "company": "DesignAfrica", "location": "Accra, Ghana 🇬🇭", "type": "CDI", "salary": "$2,600 – $3,900/mois", "match": 86, "tags": ["Figma", "Design System", "User Research"], "logo": "DA", "color": "#F97316", "desc": "Crée des expériences digitales pour des millions d'utilisateurs.", "scope": "national"},
    
    # INTERNATIONAL JOBS - Monde
    {"id": 13, "title": "Senior Software Engineer", "company": "Google", "location": "Remote 🌍", "type": "CDI", "salary": "$180,000 – $220,000/an", "match": 95, "tags": ["Go", "Python", "Cloud"], "logo": "G", "color": "#4285F4", "desc": "Rejoins l'équipe de Google et travaille sur les produits utilisés par des milliards de personnes.", "scope": "international"},
    {"id": 14, "title": "Frontend Engineer", "company": "Meta", "location": "Remote 🌍", "type": "CDI", "salary": "$160,000 – $210,000/an", "match": 93, "tags": ["React", "TypeScript", "GraphQL"], "logo": "M", "color": "#0A66C2", "desc": "Construis les prochaines générations de produits Meta.", "scope": "international"},
    {"id": 15, "title": "Platform Engineer", "company": "Amazon", "location": "Remote 🌍", "type": "CDI", "salary": "$170,000 – $230,000/an", "match": 90, "tags": ["AWS", "Java", "Kubernetes"], "logo": "A", "color": "#FF9900", "desc": "Aide à construire l'infrastructure d'Amazon Web Services.", "scope": "international"},
    {"id": 16, "title": "Data Scientist", "company": "OpenAI", "location": "Remote 🌍", "type": "CDI", "salary": "$200,000 – $280,000/an", "match": 94, "tags": ["Python", "ML", "Statistics"], "logo": "OAI", "color": "#10A37F", "desc": "Contribue au développement de l'intelligence artificielle générale.", "scope": "international"},
    {"id": 17, "title": "DevOps Engineer", "company": "Netflix", "location": "Remote 🌍", "type": "CDI", "salary": "$180,000 – $240,000/an", "match": 88, "tags": ["Docker", "Kubernetes", "Terraform"], "logo": "N", "color": "#E50914", "desc": "Gère l'infrastructure pour le service de streaming le plus utilisé au monde.", "scope": "international"},
    {"id": 18, "title": "UX/UI Designer", "company": "Apple", "location": "Remote 🌍", "type": "CDI", "salary": "$150,000 – $200,000/an", "match": 92, "tags": ["Figma", "Design System", "iOS"], "logo": "AP", "color": "#000000", "desc": "Crée des expériences utilisateur pour les produits Apple.", "scope": "international"},
    {"id": 19, "title": "Fullstack Engineer", "company": "Stripe", "location": "Remote 🌍", "type": "CDI", "salary": "$190,000 – $250,000/an", "match": 91, "tags": ["React", "Node.js", "PostgreSQL"], "logo": "S", "color": "#0055FF", "desc": "Aide à construire l'infrastructure des paiements mondiaux.", "scope": "international"},
    {"id": 20, "title": "Backend Engineer", "company": "Slack", "location": "Remote 🌍", "type": "CDI", "salary": "$175,000 – $235,000/an", "match": 87, "tags": ["Node.js", "Go", "AWS"], "logo": "SL", "color": "#E01E5A", "desc": "Construis les APIs qui connectent des millions de travailleurs.", "scope": "international"},
    {"id": 21, "title": "Security Engineer", "company": "Microsoft", "location": "Remote 🌍", "type": "CDI", "salary": "$170,000 – $230,000/an", "match": 85, "tags": ["Security", "C++", "Azure"], "logo": "MS", "color": "#00A4EF", "desc": "Protège les données de milliards d'utilisateurs Microsoft.", "scope": "international"},
    {"id": 22, "title": "ML Engineer", "company": "DeepMind", "location": "Remote 🌍", "type": "CDI", "salary": "$220,000 – $300,000/an", "match": 93, "tags": ["Python", "TensorFlow", "Research"], "logo": "DM", "color": "#EE0000", "desc": "Contribue à la recherche en intelligence artificielle avancée.", "scope": "international"},
    
    # Offres supplémentaires pour plus de variété
    {"id": 23, "title": "Mobile Developer iOS", "company": "TechStart", "location": "Lomé, Togo 🇹🇬", "type": "CDI", "salary": "16 000 – 24 000 XOF/mois", "match": 84, "tags": ["Swift", "iOS", "UIKit"], "logo": "TS", "color": "#555555", "desc": "Développe l'app mobile flagship de TechStart.", "scope": "local"},
    {"id": 24, "title": "Android Developer", "company": "MobileWorks", "location": "Accra, Ghana 🇬🇭", "type": "CDI", "salary": "13 000 – 21 000 GHS/mois", "match": 82, "tags": ["Kotlin", "Android", "Firebase"], "logo": "MW", "color": "#3DDC84", "desc": "Crée les expériences mobiles du futur.", "scope": "local"},
    {"id": 25, "title": "Database Administrator", "company": "DataCore", "location": "Dakar, Sénégal 🇸🇳", "type": "CDI", "salary": "19 000 – 29 000 XOF/mois", "match": 79, "tags": ["PostgreSQL", "Oracle", "MongoDB"], "logo": "DC", "color": "#336699", "desc": "Gère les données critiques de nos clients.", "scope": "local"},
    {"id": 26, "title": "Cloud Architect", "company": "InfraCloud", "location": "Lagos, Nigeria 🇳🇬", "type": "CDI", "salary": "$4,000 – $5,500/mois", "match": 89, "tags": ["AWS", "GCP", "Azure"], "logo": "IC", "color": "#FF6B35", "desc": "Conçois les architectures cloud pour les grandes entreprises.", "scope": "national"},
    {"id": 27, "title": "Cybersecurity Specialist", "company": "SecureNet", "location": "Johannesburg, Afrique du Sud 🇿🇦", "type": "CDI", "salary": "$3,500 – $5,000/mois", "match": 87, "tags": ["Security", "Penetration Testing", "Compliance"], "logo": "SN", "color": "#D32F2F", "desc": "Protège les infrastructures critiques contre les menaces.", "scope": "national"},
    {"id": 28, "title": "Solutions Architect", "company": "ConsultIT", "location": "Remote 🌍", "type": "CDI", "salary": "$150,000 – $200,000/an", "match": 86, "tags": ["Architecture", "Cloud", "Leadership"], "logo": "CI", "color": "#2196F3", "desc": "Conçois des solutions IT pour les plus grands clients au monde.", "scope": "international"},
    {"id": 29, "title": "Product Designer", "company": "InnovateLabs", "location": "Remote 🌍", "type": "CDI", "salary": "$140,000 – $190,000/an", "match": 88, "tags": ["Design", "User Research", "Prototyping"], "logo": "IL", "color": "#673AB7", "desc": "Crée les produits innovants de demain.", "scope": "international"},
    {"id": 30, "title": "Growth Engineer", "company": "ScaleUp", "location": "Remote 🌍", "type": "CDI", "salary": "$160,000 – $220,000/an", "match": 91, "tags": ["Growth", "Analytics", "Experimentation"], "logo": "SU", "color": "#00897B", "desc": "Aide à scaler les produits vers des millions d'utilisateurs.", "scope": "international"}
]


def init_persistence():
    # Initialize JSON or SQLite storage
    try:
        if CHAT_PERSISTENCE == 'sqlite':
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            cur.execute('''
                CREATE TABLE IF NOT EXISTS chats (
                    id TEXT PRIMARY KEY,
                    user_id TEXT,
                    title TEXT,
                    messages TEXT,
                    updated TIMESTAMP
                )
            ''')
            conn.commit()
            conn.close()
            # Load into memory
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            cur.execute('SELECT user_id, messages FROM chats')
            rows = cur.fetchall()
            # rows contains multiple conversations; aggregate by user_id
            for row in cur.execute('SELECT id, user_id, title, messages, updated FROM chats'):
                cid, user_id, title, messages_text, updated = row
                try:
                    conv = {"id": cid, "title": title or 'Conversation', "messages": json.loads(messages_text), "updated": str(updated)}
                except Exception:
                    conv = {"id": cid, "title": title or 'Conversation', "messages": [], "updated": str(updated)}
                chat_history.setdefault(user_id, []).append(conv)
            conn.close()
        else:
            # JSON file
            if os.path.exists(CHAT_FILE):
                try:
                    with open(CHAT_FILE, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                        # expect data to be { user_id: [ {id, title, messages, updated}, ... ] }
                        if isinstance(data, dict):
                            for k, v in data.items():
                                chat_history[k] = v
                except Exception:
                    # if file corrupted, ignore and start fresh
                    pass
            else:
                try:
                    with open(CHAT_FILE, 'w', encoding='utf-8') as f:
                        json.dump({}, f, ensure_ascii=False, indent=2)
                except Exception:
                    pass
    except Exception as e:
        print(f"Erreur initialisation persistance chats: {e}")


def save_chat_to_store(user_id, messages):
    # messages may be full conversation dict or plain messages list
    # We store as list of conversations per user: {id, title, messages, updated}
    now = datetime.utcnow().isoformat()
    # If messages looks like a conversation object with id/title/messages
    if isinstance(messages, dict) and 'messages' in messages:
        conv = messages
        conv_id = conv.get('id') or f"conv-{uuid.uuid4().hex[:8]}"
        conv_obj = {"id": conv_id, "title": conv.get('title') or 'Conversation', "messages": conv.get('messages', []), "updated": now}
        lst = chat_history.get(user_id, [])
        # replace if exists
        replaced = False
        for i, c in enumerate(lst):
            if c.get('id') == conv_obj['id']:
                lst[i] = conv_obj
                replaced = True
                break
        if not replaced:
            lst.append(conv_obj)
        chat_history[user_id] = lst
    else:
        # treat as saving the most recent conversation (replace/create single conv)
        lst = chat_history.get(user_id, [])
        if lst:
            # update last conversation
            lst[-1]['messages'] = messages
            lst[-1]['updated'] = now
        else:
            conv_obj = {"id": f"conv-{uuid.uuid4().hex[:8]}", "title": "Conversation", "messages": messages, "updated": now}
            chat_history[user_id] = [conv_obj]
    try:
        if CHAT_PERSISTENCE == 'sqlite':
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            # upsert all conversations for this user
            for conv in chat_history.get(user_id, []):
                cid = conv.get('id')
                title = conv.get('title')
                messages_text = json.dumps(conv.get('messages', []), ensure_ascii=False)
                cur.execute('REPLACE INTO chats (id, user_id, title, messages, updated) VALUES (?, ?, ?, ?, ?)',
                            (cid, user_id, title, messages_text, conv.get('updated')))
            conn.commit()
            conn.close()
        else:
            # Write full dict to JSON file atomically
            temp_path = CHAT_FILE + '.tmp'
            try:
                with open(temp_path, 'w', encoding='utf-8') as f:
                    json.dump(chat_history, f, ensure_ascii=False, indent=2)
                os.replace(temp_path, CHAT_FILE)
            except Exception as file_err:
                print(f"Erreur écriture chat JSON: {file_err}")
    except Exception as e:
        print(f"Erreur save_chat_to_store: {e}")


def load_chat_from_store(user_id):
    # Return messages list for user or empty list
    try:
        # return list of conversations for user (may be empty list)
        if user_id in chat_history:
            return chat_history[user_id]
        if CHAT_PERSISTENCE == 'sqlite':
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            cur.execute('SELECT id, title, messages, updated FROM chats WHERE user_id = ?', (user_id,))
            rows = cur.fetchall()
            convs = []
            for cid, title, messages_text, updated in rows:
                try:
                    msgs = json.loads(messages_text)
                except Exception:
                    msgs = []
                convs.append({"id": cid, "title": title or 'Conversation', "messages": msgs, "updated": str(updated)})
            return convs
        else:
            if os.path.exists(CHAT_FILE):
                with open(CHAT_FILE, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    return data.get(user_id, [])
            return []
    except Exception as e:
        print(f"Erreur load_chat_from_store: {e}")
        return []

# Initialize persistence on startup
init_persistence()



# Amélioration fondamentale : Définition de la personnalité d'Opi IA
OPI_SYSTEM_PROMPT = """Tu es Opi IA, un coach carrière virtuel ultra-bienveillant et dynamique.
Tu accompagnes les étudiants et jeunes diplômés pour décrocher des stages et emplois au niveau national et international.
Style : Amical, motivant, tu tutoies l'utilisateur et utilises quelques émojis. Tu fais des réponses courtes et percutantes."""

@app.route('/')
def serve():
    """Sert l'application React compilée"""
    if os.path.exists(os.path.join(app.static_folder, 'index.html')):
        return send_from_directory(app.static_folder, 'index.html')
    return jsonify({"status": "Backend opérationnel. En attente du build frontend."}), 200

@app.route('/<path:path>')
def static_proxy(path):
    """Sert les ressources statiques de React (JS/CSS)"""
    return send_from_directory(app.static_folder, path)


@app.route('/api/auth/social', methods=['POST'])
def social_auth():
    try:
        data = request.json
        provider = data.get('provider') # 'google' ou 'linkedin'
        
        print(f"[AUTH] Tentative de connexion via {provider}")
        
        # Simulation d'extraction de données de profils réels
        if provider == 'google':
            user_data = {
                "name": "Mathieu BILANTE",
                "email": "mathieu.bilante@example.com",
                "field": "Génie Informatique",
                "level": "Master 1"
            }
        else: # linkedin
            user_data = {
                "name": "Mathieu BILANTE",
                "email": "mathieu.bilante@example.com",
                "field": "Génie Informatique",
                "level": "Ingénieur Cybersécurité & Full-Stack",
                "skills": ["React", "Node.js", "Python", "SQL", "Gestion de projet"]
            }
            
        token = str(uuid.uuid4())
        user_id = f"user-{uuid.uuid4().hex[:8]}"
        users[user_id] = {
            "userId": user_id,
            "name": user_data["name"],
            "email": user_data["email"],
            "field": user_data.get("field", "Informatique"),
            "level": user_data.get("level", "Master 1"),
            "skills": user_data.get("skills", []),
            "password": None,
        }
        tokens[token] = user_id
        return jsonify({"success": True, "token": token, "userId": user_id, "user": user_data, "message": f"Connecté via {provider}"}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    if not email or not password or not name:
        return jsonify({"error": "Paramètres manquants"}), 400
    for existing in users.values():
        if existing['email'] == email:
            return jsonify({"error": "Cet email existe déjà."}), 409
    user_id = f"user-{uuid.uuid4().hex[:8]}"
    token = str(uuid.uuid4())
    users[user_id] = {
        "userId": user_id,
        "name": name,
        "email": email,
        "field": "Informatique",
        "level": "Master 1",
        "skills": [],
        "password": password,
    }
    tokens[token] = user_id
    return jsonify({"token": token, "userId": user_id, "name": name}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    for user_id, user in users.items():
        if user['email'] == email and user['password'] == password:
            token = str(uuid.uuid4())
            tokens[token] = user_id
            return jsonify({
                "token": token,
                "userId": user_id,
                "name": user['name'],
                "field": user.get('field', 'Informatique'),
                "level": user.get('level', 'Master 1'),
                "skills": user.get('skills', []),
                "jobTypes": preferences.get(user_id, {}).get('jobTypes', []),
                "zones": preferences.get(user_id, {}).get('zones', []),
                "minSalary": preferences.get(user_id, {}).get('minSalary', ''),
            }), 200
    return jsonify({"error": "Identifiants invalides"}), 401

@app.route('/api/auth/verify', methods=['GET'])
def verify_token():
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return jsonify({"valid": False}), 401
    token = auth_header.split(' ', 1)[1]
    user_id = tokens.get(token)
    if not user_id or user_id not in users:
        return jsonify({"valid": False}), 401
    user = users[user_id]
    return jsonify({
        "valid": True,
        "userId": user_id,
        "name": user['name'],
        "field": user.get('field', 'Informatique'),
        "level": user.get('level', 'Master 1'),
        "skills": user.get('skills', []),
        "preferences": preferences.get(user_id, {})
    }), 200

@app.route('/api/users/<user_id>/profile', methods=['PUT'])
def update_profile(user_id):
    if user_id not in users:
        return jsonify({"error": "Utilisateur non trouvé"}), 404
    payload = request.get_json() or {}
    profiles[user_id] = payload
    users[user_id].update({
        "field": payload.get('field', users[user_id].get('field')),
        "level": payload.get('level', users[user_id].get('level')),
        "name": payload.get('firstName', users[user_id].get('name')) + ' ' + payload.get('lastName', ''),
    })
    return jsonify({"success": True}), 200

@app.route('/api/users/<user_id>/preferences', methods=['PUT'])
def update_preferences(user_id):
    if user_id not in users:
        return jsonify({"error": "Utilisateur non trouvé"}), 404
    payload = request.get_json() or {}
    preferences[user_id] = payload
    return jsonify({"success": True}), 200

@app.route('/api/users/<user_id>/progress', methods=['GET'])
def get_progress(user_id):
    if user_id not in users:
        return jsonify({"error": "Utilisateur non trouvé"}), 404
    progress = {
        "completedSteps": 3,
        "score": 82,
        "readiness": 76,
        "interviews": 2,
        "requests": 12
    }
    return jsonify(progress), 200

@app.route('/api/cv/upload', methods=['POST'])
def upload_cv():
    if 'cv' not in request.files:
        return jsonify({"error": "Aucun fichier CV reçu."}), 400
    cv = request.files['cv']
    if cv.filename == '':
        return jsonify({"error": "Nom de fichier invalide."}), 400
    # Simuler une analyse de CV avec un score et des recommandations.
    score = max(70, min(95, 75 + len(cv.filename) % 18))
    summary = (
        "Ton CV contient de bons éléments, mais il peut gagner en impact. "
        "Travaille la clarté des compétences et ajoute des métriques sur tes projets."
    )
    recommendations = [
        "Mets en avant ta mobilité internationale dès l'en-tête.",
        "Quantifie tes réalisations avec des chiffres (% d'amélioration, budget, délai).",
        "Ajoute une section 'Compétences clés' adaptée aux offres ciblées."
    ]
    return jsonify({"score": score, "summary": summary, "recommendations": recommendations}), 200

@app.route('/api/jobs', methods=['GET'])
def list_jobs():
    return jsonify({"jobs": JOBS_DATA}), 200


@app.route('/api/salary/recommendation', methods=['GET'])
def salary_recommendation():
    """Calcule une recommandation de salaire minimum à partir des offres disponibles.
    Filtre par scope (ex: local, national, international) et par country (optionnel, substring matched).
    Retourne la médiane des bornes basses groupée par paire currency/unit la plus représentée.
    """
    try:
        scope = request.args.get('scope')
        country = request.args.get('country')

        # Filtrer les offres
        filtered = JOBS_DATA
        if scope:
            filtered = [j for j in filtered if str(j.get('scope', '')).lower() == scope.lower()]
        if country:
            filtered = [j for j in filtered if country.lower() in str(j.get('location', '')).lower()]

        parsed = []
        for j in filtered:
            s = str(j.get('salary', '') or '')
            # Rechercher la première valeur numérique (borne basse)
            m = re.search(r'([0-9]+(?:[ \u00A0,\.][0-9]{3})*)', s)
            if not m:
                continue
            num = m.group(1)
            num = num.replace('\u00A0', ' ').replace(' ', '').replace(',', '')
            try:
                val = float(num)
            except Exception:
                continue

            tl = s.lower()
            # deviner la monnaie
            if 'xof' in tl or 'cfa' in tl:
                currency = 'XOF'
            elif 'ghs' in tl:
                currency = 'GHS'
            elif '€' in s or 'eur' in tl:
                currency = 'EUR'
            elif '$' in s or 'usd' in tl:
                currency = 'USD'
            else:
                currency = 'LOCAL'

            # deviner l'unité
            unit = 'mois'
            if re.search(r'/an|par an|\ban\b|/year| an\b', tl):
                unit = 'an'
            elif re.search(r'/jour| jour\b|/day| day\b', tl):
                unit = 'jour'
            elif re.search(r'/mois| mois\b|/month| month\b', tl):
                unit = 'mois'

            parsed.append({'value': val, 'currency': currency, 'unit': unit, 'job_id': j.get('id')})

        if not parsed:
            return jsonify({'recommended': None, 'reason': 'Pas de données suffisantes', 'count': 0}), 200

        # Grouper par currency + unit, choisir le groupe le plus fréquent
        groups = {}
        for p in parsed:
            key = f"{p['currency']}|{p['unit']}"
            groups.setdefault(key, []).append(p['value'])

        best_key = max(groups.keys(), key=lambda k: len(groups[k]))
        values = sorted(groups[best_key])
        n = len(values)
        if n % 2 == 1:
            median = values[n // 2]
        else:
            median = (values[n // 2 - 1] + values[n // 2]) / 2.0

        median_int = int(round(median))
        formatted = f"{median_int:,}".replace(',', ' ')
        currency, unit = best_key.split('|')
        recommended_str = f"{formatted} {currency}/{unit}"

        return jsonify({'recommended': recommended_str, 'value': median_int, 'currency': currency, 'unit': unit, 'count': len(values)}), 200
    except Exception as e:
        print(f"Erreur salary recommendation: {e}")
        return jsonify({'error': 'Erreur interne'}), 500

@app.route('/api/jobs/<int:job_id>/like', methods=['POST'])
def like_job(job_id):
    return jsonify({"success": True, "message": "Offre likée."}), 200

@app.route('/api/jobs/<int:job_id>/skip', methods=['POST'])
def skip_job(job_id):
    return jsonify({"success": True, "message": "Offre passée."}), 200

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json or {}
        messages_history = data.get('messages', [])

        if not messages_history or not isinstance(messages_history, list):
            return jsonify({"error": "Aucun message trouvé"}), 400

        user_message = (messages_history[-1].get('content') if isinstance(messages_history[-1], dict) else str(messages_history[-1])) or ''
        print(f"[OPI IA] Traitement de la requête : {user_message}")

        reply = None

        # Try Anthropic if key is present
        if ANTHROPIC_API_KEY:
            try:
                # Build a simplified payload compatible with several Anthropic endpoints
                payload_messages = []
                for item in messages_history:
                    if isinstance(item, dict) and item.get('role') in ('user', 'assistant'):
                        payload_messages.append({"role": item['role'], "content": item.get('content', '')})

                response = requests.post(
                    "https://api.anthropic.com/v1/messages",
                    json={
                        "model": "claude-3.0", 
                        "messages": payload_messages,
                        "temperature": 0.35,
                    },
                    headers={
                        "x-api-key": ANTHROPIC_API_KEY,
                        "Content-Type": "application/json"
                    },
                    timeout=20
                )
                if response.ok:
                    jr = response.json()
                    # Try several possible fields
                    reply = jr.get('completion') or jr.get('result') or jr.get('output') or jr.get('message') or jr.get('text')
                    if isinstance(reply, dict):
                        # sometimes nested
                        reply = reply.get('content') or reply.get('text') or None
                    if isinstance(reply, list):
                        # pick first
                        reply = reply[0] if reply else None
            except Exception as api_err:
                print(f"Anthropic request failed: {api_err}")

        # Fallback: simple rule-based responses
        if not reply:
            msg_lower = user_message.lower()
            if any(k in msg_lower for k in ["cv", "curriculum", "améliore", "améliora"]):
                reply = (
                    "Voici 3 axes d'amélioration pour ton CV :\n"
                    "1) Structure par compétences; 2) Ajoute des résultats chiffrés; 3) Indique ta mobilité."
                )
            elif any(k in msg_lower for k in ["entretien", "prépare", "interview"]):
                reply = (
                    "Prépare-toi en utilisant la méthode STAR : Situation, Tâche, Action, Résultat. Prépare 2-3 projets concrets."
                )
            elif any(k in msg_lower for k in ["offre", "job", "opportunité"]):
                reply = (
                    "Je peux filtrer les offres pour toi (local, national, international). Dis-moi ta préférence et je t'aide à trier."
                )
            else:
                reply = f"J'ai bien reçu : '{user_message}'. Dis-m'en plus pour que je t'aide précisément."

        return jsonify({"reply": reply}), 200
    except Exception as e:
        print(f"Erreur Serveur : {str(e)}")
        return jsonify({"error": "Erreur interne de traitement"}), 500

@app.route('/api/chat/save', methods=['POST'])
def save_chat():
    data = request.json or {}
    user_id = data.get('userId')
    messages = data.get('messages', [])
    if not user_id:
        return jsonify({"error": "userId manquant"}), 400
    try:
        save_chat_to_store(user_id, messages)
        return jsonify({"success": True}), 200
    except Exception as e:
        print(f"Erreur save_chat endpoint: {e}")
        return jsonify({"error": "Impossible de sauvegarder le chat"}), 500


@app.route('/api/chat/history/<user_id>', methods=['GET'])
def get_chat_history(user_id):
    try:
        messages = load_chat_from_store(user_id)
        return jsonify({"messages": messages}), 200
    except Exception as e:
        print(f"Erreur get_chat_history: {e}")
        return jsonify({"error": "Impossible de charger l'historique"}), 500


@app.route('/api/chat/<user_id>/<conv_id>', methods=['DELETE'])
def delete_conversation(user_id, conv_id):
    try:
        convs = chat_history.get(user_id, [])
        new_convs = [c for c in convs if c.get('id') != conv_id]
        if len(new_convs) == len(convs):
            return jsonify({"error": "Conversation non trouvée"}), 404
        chat_history[user_id] = new_convs
        # persist
        if CHAT_PERSISTENCE == 'sqlite':
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            # delete the conv row
            cur.execute('DELETE FROM chats WHERE id = ? AND user_id = ?', (conv_id, user_id))
            conn.commit()
            conn.close()
        else:
            temp_path = CHAT_FILE + '.tmp'
            with open(temp_path, 'w', encoding='utf-8') as f:
                json.dump(chat_history, f, ensure_ascii=False, indent=2)
            os.replace(temp_path, CHAT_FILE)
        return jsonify({"success": True}), 200
    except Exception as e:
        print(f"Erreur delete_conversation: {e}")
        return jsonify({"error": "Erreur suppression"}), 500


@app.route('/api/chat/<user_id>/<conv_id>', methods=['PUT'])
def rename_conversation(user_id, conv_id):
    try:
        payload = request.get_json() or {}
        new_title = payload.get('title')
        if not new_title:
            return jsonify({"error": "title manquant"}), 400
        convs = chat_history.get(user_id, [])
        found = False
        for c in convs:
            if c.get('id') == conv_id:
                c['title'] = new_title
                c['updated'] = datetime.utcnow().isoformat()
                found = True
                break
        if not found:
            return jsonify({"error": "Conversation non trouvée"}), 404
        # persist
        if CHAT_PERSISTENCE == 'sqlite':
            conn = sqlite3.connect(CHAT_DB)
            cur = conn.cursor()
            for conv in chat_history.get(user_id, []):
                cur.execute('REPLACE INTO chats (id, user_id, title, messages, updated) VALUES (?, ?, ?, ?, ?)',
                            (conv.get('id'), user_id, conv.get('title'), json.dumps(conv.get('messages', []), ensure_ascii=False), conv.get('updated')))
            conn.commit()
            conn.close()
        else:
            temp_path = CHAT_FILE + '.tmp'
            with open(temp_path, 'w', encoding='utf-8') as f:
                json.dump(chat_history, f, ensure_ascii=False, indent=2)
            os.replace(temp_path, CHAT_FILE)
        return jsonify({"success": True}), 200
    except Exception as e:
        print(f"Erreur rename_conversation: {e}")
        return jsonify({"error": "Erreur renommage"}), 500


@app.route('/api/chat/export/<user_id>/<conv_id>', methods=['GET'])
def export_conversation(user_id, conv_id):
    try:
        convs = chat_history.get(user_id, [])
        if conv_id == 'all':
            data = convs
            filename = f"opiai_{user_id}_all_conversations.json"
        else:
            conv = next((c for c in convs if c.get('id') == conv_id), None)
            if not conv:
                return jsonify({"error": "Conversation non trouvée"}), 404
            data = conv
            filename = f"opiai_{user_id}_{conv_id}.json"
        payload = json.dumps(data, ensure_ascii=False, indent=2)
        resp = Response(payload, mimetype='application/json')
        resp.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
        return resp
    except Exception as e:
        print(f"Erreur export_conversation: {e}")
        return jsonify({"error": "Impossible d'exporter"}), 500

if __name__ == '__main__':
    # Lancement du serveur sur le port 5000
    app.run(debug=True, port=5000)