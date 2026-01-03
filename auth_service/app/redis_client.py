import redis
import os

# Initialize Redis client
# Defaults to localhost if not specified, but docker-compose sets it to 'redis'
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
REDIS_PASSWORD = os.getenv("REDIS_PASSWORD", None)
REDIS_SSL = os.getenv("REDIS_SSL", "false").lower() == "true"

# Create Redis connection with support for Azure Redis
redis_kwargs = {
    "host": REDIS_HOST,
    "port": REDIS_PORT,
    "db": 0,
    "decode_responses": True
}

# Add password if provided (required for Azure Redis)
if REDIS_PASSWORD:
    redis_kwargs["password"] = REDIS_PASSWORD

# Enable SSL if specified (required for Azure Redis)
if REDIS_SSL:
    redis_kwargs["ssl"] = True
    redis_kwargs["ssl_cert_reqs"] = None  # Disable certificate verification for Azure

r = redis.Redis(**redis_kwargs)

def add_token_to_blacklist(token: str, ttl_seconds: int):
    """
    Add a token to the blacklist with a specific Time-To-Live (TTL).
    After TTL expires, the key is automatically removed from Redis.
    """
    # Key format: blacklist:token_string
    key = f"blacklist:{token}"
    r.set(key, "revoked", ex=ttl_seconds)

def is_token_blacklisted(token: str) -> bool:
    """
    Check if a token is in the blacklist.
    """
    key = f"blacklist:{token}"
    return r.exists(key) > 0
