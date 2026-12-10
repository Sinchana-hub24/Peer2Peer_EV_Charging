import hashlib
import hmac
import os
import secrets
import jwt
from datetime import datetime, timedelta, timezone
SECRET_KEY=os.getenv("JWT_SECRET_KEY","local-only-change-this-secret-before-deployment")
ALGORITHM="HS256"
TOKEN_EXPIRE_HOURS=int(os.getenv("TOKEN_EXPIRE_HOURS","12"))
def hash_password(password:str)->str:
    salt=secrets.token_hex(16)
    hashed=hashlib.pbkdf2_hmac("sha256",password.encode("utf-8"),salt.encode("utf-8"),310000).hex()
    return f"{salt}$" + hashed
def verify_password(password:str,stored_hash:str)->bool:
    try:
        salt,expected_hash=stored_hash.split("$",1)
        actual=hashlib.pbkdf2_hmac("sha256",password.encode("utf-8"),salt.encode("utf-8"),310000).hex()
        return hmac.compare_digest(actual,expected_hash)
    except (ValueError,AttributeError): return False
def create_access_token(user_id:int,role:str):
    now=datetime.now(timezone.utc)
    return jwt.encode({"sub":str(user_id),"role":role,"iat":now,"exp":now+timedelta(hours=TOKEN_EXPIRE_HOURS)},SECRET_KEY,algorithm=ALGORITHM)
def decode_access_token(token:str):
    return jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
