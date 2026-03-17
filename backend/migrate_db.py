import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()

# Get DB URL from environment or database.py logic
DATABASE_URL = os.getenv("DB_URL", "postgresql://kashif:StrongPass2026xYqz@localhost:5432/user_db")
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

engine = create_engine(DATABASE_URL)

def run_migration():
    print(f"✅ Migration script started. Database: {DATABASE_URL.rsplit('/', 1)[-1]}")
    
    with engine.connect() as connection:
        # List of columns that might be missing in the User table
        user_columns = [
            ("first_name", "VARCHAR(255)"),
            ("last_name", "VARCHAR(255)"),
            ("phone", "VARCHAR(25)"),
            ("gender", "VARCHAR(20)"),
            ("address", "TEXT"),
            ("avatar_url", "TEXT")
        ]
        
        for col_name, col_type in user_columns:
            check_query = text(f"""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name='brainhalf_users' AND column_name='{col_name}';
            """)
            result = connection.execute(check_query).fetchone()
            
            if not result:
                print(f"⚡ Adding '{col_name}' column to 'brainhalf_users' table...")
                connection.execute(text(f"ALTER TABLE brainhalf_users ADD COLUMN {col_name} {col_type};"))
                connection.commit()
                print(f"✅ Created column: {col_name}")
            else:
                print(f"✔️ Column '{col_name}' already exists.")

    print("🚀 Database migration check finished successfully.")

if __name__ == "__main__":
    try:
        run_migration()
    except Exception as e:
        print(f"Migration Error: {e}")
