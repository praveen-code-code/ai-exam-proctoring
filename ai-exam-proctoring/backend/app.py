from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import sqlite3
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

app = Flask(__name__)
CORS(app)

# Database initialization
def init_db():
    conn = sqlite3.connect('exam_proctoring.db')
    c = conn.cursor()
    
    c.execute('''CREATE TABLE IF NOT EXISTS exams
                 (id INTEGER PRIMARY KEY, title TEXT, duration INTEGER, total_questions INTEGER, created_at TIMESTAMP)''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS questions
                 (id INTEGER PRIMARY KEY, exam_id INTEGER, question_text TEXT, options TEXT, correct_answer TEXT, FOREIGN KEY(exam_id) REFERENCES exams(id))''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS candidates
                 (id INTEGER PRIMARY KEY, exam_id INTEGER, name TEXT, email TEXT, start_time TIMESTAMP, end_time TIMESTAMP, FOREIGN KEY(exam_id) REFERENCES exams(id))''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS answers
                 (id INTEGER PRIMARY KEY, candidate_id INTEGER, question_id INTEGER, answer_text TEXT, timestamp TIMESTAMP, FOREIGN KEY(candidate_id) REFERENCES candidates(id), FOREIGN KEY(question_id) REFERENCES questions(id))''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS proctoring_logs
                 (id INTEGER PRIMARY KEY, candidate_id INTEGER, event_type TEXT, severity TEXT, details TEXT, timestamp TIMESTAMP, FOREIGN KEY(candidate_id) REFERENCES candidates(id))''')
    
    conn.commit()
    
    # Seed data if empty
    c.execute("SELECT COUNT(*) FROM candidates")
    if c.fetchone()[0] == 0:
        seed_data(conn)
    
    conn.close()

def seed_data(conn):
    """Generate realistic synthetic exam proctoring data"""
    np.random.seed(42)
    c = conn.cursor()
    
    student_names = ['Aarav Sharma', 'Priya Verma', 'Arjun Singh', 'Divya Patel', 'Nikhil Kumar',
                     'Ananya Gupta', 'Rohan Iyer', 'Aditi Nair', 'Vihaan Rao', 'Ishita Mishra']
    exam_titles = ['Data Science Fundamentals', 'Python Programming', 'Machine Learning', 'Web Development', 'Database Design']
    questions = [
        'What is the primary goal of machine learning?',
        'Explain the difference between supervised and unsupervised learning.',
        'What is overfitting in machine learning?',
        'Define feature engineering.',
        'What is the purpose of cross-validation?'
    ]
    
    # Create exam first
    c.execute('INSERT INTO exams (title, duration, total_questions, created_at) VALUES (?, ?, ?, ?)',
             ('Full Stack Technical Assessment', 120, 5, datetime.now()))
    exam_id = c.lastrowid
    
    # Insert questions
    question_ids = []
    correct_answers = ['It aims to enable computers to learn from data', 'Supervised uses labeled data, unsupervised does not',
                      'Model performs well on training data but poorly on test data', 'Selecting and transforming variables for models',
                      'To evaluate model performance on different data splits']
    
    for i, q in enumerate(questions):
        c.execute('INSERT INTO questions (exam_id, question_text, options, correct_answer) VALUES (?, ?, ?, ?)',
                 (exam_id, q, json.dumps(['Option A', 'Option B', 'Option C', 'Option D']), correct_answers[i]))
        question_ids.append(c.lastrowid)
    
    # Generate 30 candidate records
    for i in range(30):
        name = np.random.choice(student_names)
        email = f"student{i+1:02d}@university.edu"
        start_time = datetime.now() - timedelta(days=np.random.randint(0, 30))
        end_time = start_time + timedelta(minutes=np.random.randint(60, 120))
        
        c.execute('INSERT INTO candidates (exam_id, name, email, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
                 (exam_id, name, email, start_time, end_time))
        candidate_id = c.lastrowid
        
        # Add answers for each question
        correct_count = np.random.randint(2, 5)
        correct_indices = np.random.choice(len(question_ids), correct_count, replace=False)
        
        for j, q_id in enumerate(question_ids):
            if j in correct_indices:
                answer = correct_answers[j]
                is_correct = True
            else:
                answer = np.random.choice(['Option A', 'Option B', 'Option C', 'Option D'])
                is_correct = False
            
            answer_time = start_time + timedelta(seconds=np.random.randint(30, 600))
            c.execute('INSERT INTO answers (candidate_id, question_id, answer_text, timestamp) VALUES (?, ?, ?, ?)',
                     (candidate_id, q_id, answer, answer_time))
        
        # Add some suspicious activity flags
        if np.random.random() < 0.3:  # 30% have suspicious activity
            severity = np.random.choice(['low', 'medium', 'high'])
            activity_type = np.random.choice(['rapid_answer', 'multiple_clicks', 'screen_switch', 'tab_switch'])
            c.execute('INSERT INTO proctoring_logs (candidate_id, event_type, severity, details, timestamp) VALUES (?, ?, ?, ?, ?)',
                     (candidate_id, activity_type, severity, f'{activity_type} detected', datetime.now()))
    
    conn.commit()

init_db()

def detect_plagiarism(answer1, answer2):
    """Detect plagiarism between two answers using cosine similarity"""
    vectorizer = TfidfVectorizer()
    try:
        tfidf = vectorizer.fit_transform([answer1, answer2])
        similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return float(similarity)
    except:
        return 0.0

def detect_suspicious_activity(answers_data, time_data):
    """Detect suspicious activity patterns"""
    suspicious_events = []
    
    # Check for rapid answers (< 10 seconds per question)
    for i, time_taken in enumerate(time_data):
        if time_taken < 10 and time_taken > 0:
            suspicious_events.append({
                'type': 'rapid_answer',
                'question_id': i,
                'severity': 'medium',
                'time_taken': time_taken
            })
    
    # Check for too many clicks
    if len(answers_data) > len(set(answers_data)) * 0.5:
        suspicious_events.append({
            'type': 'multiple_clicks',
            'severity': 'medium',
            'description': 'Multiple attempts on same question'
        })
    
    return suspicious_events

def calculate_score(correct_answers, total_questions):
    """Calculate performance score"""
    if total_questions == 0:
        return 0
    return round((correct_answers / total_questions) * 100, 2)

def get_risk_level(plagiarism_score, suspicious_count, performance):
    """Determine risk level based on metrics"""
    if plagiarism_score > 0.7 or suspicious_count > 5:
        return 'high'
    elif plagiarism_score > 0.5 or suspicious_count > 2:
        return 'medium'
    return 'low'

@app.route('/api/start-exam', methods=['POST'])
def start_exam():
    try:
        data = request.json
        conn = sqlite3.connect('exam_proctoring.db')
        c = conn.cursor()
        
        # Create new exam
        c.execute('INSERT INTO exams (title, duration, total_questions, created_at) VALUES (?, ?, ?, ?)',
                 (data.get('title'), data.get('duration'), data.get('total_questions'), datetime.now()))
        exam_id = c.lastrowid
        
        # Add questions
        for q in data.get('questions', []):
            c.execute('INSERT INTO questions (exam_id, question_text, options, correct_answer) VALUES (?, ?, ?, ?)',
                     (exam_id, q['text'], json.dumps(q['options']), q['correct']))
        
        # Register candidate
        c.execute('INSERT INTO candidates (exam_id, name, email, start_time) VALUES (?, ?, ?, ?)',
                 (exam_id, data.get('candidate_name'), data.get('candidate_email'), datetime.now()))
        candidate_id = c.lastrowid
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'exam_id': exam_id,
            'candidate_id': candidate_id,
            'message': 'Exam started successfully'
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/submit-answer', methods=['POST'])
def submit_answer():
    try:
        data = request.json
        conn = sqlite3.connect('exam_proctoring.db')
        c = conn.cursor()
        
        candidate_id = data.get('candidate_id')
        question_id = data.get('question_id')
        answer = data.get('answer')
        time_taken = data.get('time_taken', 0)
        
        # Check for suspicious activity
        if time_taken < 10 and time_taken > 0:
            c.execute('INSERT INTO proctoring_logs (candidate_id, event_type, severity, details, timestamp) VALUES (?, ?, ?, ?, ?)',
                     (candidate_id, 'rapid_answer', 'medium', f'Answered in {time_taken}s', datetime.now()))
        
        # Store answer
        c.execute('INSERT INTO answers (candidate_id, question_id, answer_text, timestamp) VALUES (?, ?, ?, ?)',
                 (candidate_id, question_id, answer, datetime.now()))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Answer submitted'}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/exam-results/<int:candidate_id>', methods=['GET'])
def exam_results(candidate_id):
    try:
        conn = sqlite3.connect('exam_proctoring.db')
        c = conn.cursor()
        
        # Get candidate info
        c.execute('SELECT * FROM candidates WHERE id = ?', (candidate_id,))
        candidate = c.fetchone()
        
        # Get answers
        c.execute('''SELECT a.id, a.question_id, a.answer_text, q.correct_answer, q.question_text
                     FROM answers a
                     JOIN questions q ON a.question_id = q.id
                     WHERE a.candidate_id = ?''', (candidate_id,))
        answers = c.fetchall()
        
        # Calculate score
        correct = sum(1 for ans in answers if ans[3] == ans[2])
        total = len(answers)
        score = calculate_score(correct, total)
        
        # Get suspicious activities
        c.execute('SELECT * FROM proctoring_logs WHERE candidate_id = ?', (candidate_id,))
        logs = c.fetchall()
        suspicious_count = len(logs)
        
        # Plagiarism detection (simplified)
        plagiarism_scores = []
        for i, ans1 in enumerate(answers):
            for ans2 in answers[i+1:]:
                sim = detect_plagiarism(ans1[2], ans2[2])
                if sim > 0.5:
                    plagiarism_scores.append(sim)
        
        avg_plagiarism = np.mean(plagiarism_scores) if plagiarism_scores else 0.0
        risk_level = get_risk_level(avg_plagiarism, suspicious_count, score)
        
        conn.close()
        
        return jsonify({
            'candidate_name': candidate[2] if candidate else 'Unknown',
            'score': score,
            'correct_answers': correct,
            'total_questions': total,
            'plagiarism_score': round(avg_plagiarism, 3),
            'suspicious_activities': suspicious_count,
            'risk_level': risk_level,
            'answers': [{'q': ans[4], 'submitted': ans[2], 'correct': ans[3], 'is_correct': ans[2] == ans[3]} for ans in answers]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/analytics', methods=['GET'])
def analytics():
    try:
        conn = sqlite3.connect('exam_proctoring.db')
        c = conn.cursor()
        
        # Get all exam stats
        c.execute('SELECT COUNT(*) FROM exams')
        total_exams = c.fetchone()[0]
        
        c.execute('SELECT COUNT(*) FROM candidates')
        total_candidates = c.fetchone()[0]
        
        # Average score
        c.execute('''SELECT AVG(CAST(COUNT(*) AS FLOAT)) FROM answers 
                     GROUP BY candidate_id''')
        result = c.fetchone()
        
        # Risk distribution
        c.execute('SELECT COUNT(*) FROM proctoring_logs WHERE severity = "high"')
        high_risk = c.fetchone()[0]
        
        c.execute('SELECT COUNT(*) FROM proctoring_logs WHERE severity = "medium"')
        medium_risk = c.fetchone()[0]
        
        conn.close()
        
        return jsonify({
            'total_exams': total_exams,
            'total_candidates': total_candidates,
            'high_risk_count': high_risk,
            'medium_risk_count': medium_risk,
            'low_risk_count': max(0, total_candidates - high_risk - medium_risk)
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
